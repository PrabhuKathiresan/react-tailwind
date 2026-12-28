import {
  forwardRef,
  useId,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react'

import { Label } from '../Label'
import { Badge } from '../Badge'
import { Loader } from '../Loader'
import { TextContent } from '../TextContent'
import { Button } from '../Button'
import { MobilePicker } from '../MobilePicker'

import { isArray } from '../../utils/is-array'
import { buildClassName } from '../../utils/build-classname'
import { REDUCED_MOTION_FADE } from '../../utils/reduced-motion'
import { isEmpty } from '../../utils/is-empty'
import { useDebounce } from '../../hooks/use-debounce'

import CheckIcon from '../Icons/Check.svg'
import ChevronDownIcon from '../Icons/ChevronDown.svg'
import XIcon from '../Icons/X.svg'
import CirclePlusIcon from '../Icons/CirclePlus.svg'
import type { BaseOption, SelectBoxProps, SelectBoxSize } from './SelectBox.types'
import { buildInputClass } from '../Input'
import { BodyText } from '../BodyText'
import { useLabels } from '../LabelsProvider'

const NOOP = () => {}
const EMPTY_ARRAY: any[] = []

const sizeClasses: Record<
  SelectBoxSize,
  { input: string; group: string; icon: string; badgeSize: 'sm' | 'md' }
> = {
  sm: {
    input: 'px-2.5 py-1.5 text-base md:text-xs leading-5 min-h-[32px]',
    group: 'w-8 text-xs',
    icon: 'size-3.5',
    badgeSize: 'sm',
  },
  md: {
    input: 'px-3.5 py-2 pointer-coarse:py-2.5 text-base md:text-sm leading-6 min-h-[38px]',
    group: 'w-10 text-sm',
    icon: 'size-4',
    badgeSize: 'md',
  },
  lg: {
    input: 'px-4 py-2.5 text-base leading-7 min-h-[46px]',
    group: 'w-12 text-base',
    icon: 'size-5',
    badgeSize: 'md',
  },
}

// A second line under the label, telling apart options that share one (two
// customers with the same name). Same fields MobilePicker reads.
const optionDescription = (option: unknown): string | undefined =>
  typeof option === 'object' && option !== null
    ? (option as BaseOption).description || (option as BaseOption).subtitle || undefined
    : undefined

export const SelectBox = forwardRef(
  <T extends BaseOption | string = BaseOption>(
    props: SelectBoxProps<T>,
    forwardedRef: React.Ref<HTMLInputElement | HTMLDivElement | null>,
  ) => {
    const labels = useLabels()
    const {
      labelKey = 'label',
      valueKey = 'value',
      name,
      id: idProp,
      options = EMPTY_ARRAY,
      groups,
      selected: selectedProp,
      defaultSelected,
      size = 'md',
      label = null,
      labelWrapperClass = '',
      labelClass = '',
      labelHint = null,
      disabled = false,
      readOnly = false,
      containerClass = '',
      onChange: onChangeProp = NOOP,
      placeholder,
      // No default: one here (it was z-20) would win over the list's own z-50 when the classes
      // merge, putting the list under sticky table columns and headers.
      dropdownContainerClass,
      dropdownMinWidth,
      multiple = false,
      maxSelection,
      showSelectAll = false,
      immediate = true,
      showErrorMessage = true,
      error = null,
      helperText,
      leftGroup,
      renderOption,
      async = false,
      searchable = true,
      required = false,
      allowAdd = false,
      addNewText = labels.create,
      onAdd = NOOP,
      allowClear = false,
      allowFreeText = false,
      modalDropdown = false,
      noOptionsText = labels.noOptions,
    } = props
    // Without an id (or a name to use), the label still names the field.
    const generatedId = useId()
    const id = idProp ?? name ?? generatedId

    // Uncontrolled when `selected` is not passed: keep the selection internally.
    const isControlled = selectedProp !== undefined
    const [internalSelected, setInternalSelected] = useState<T | T[] | null>(
      defaultSelected ?? null,
    )
    const selected = isControlled ? selectedProp : internalSelected

    const onChange = useCallback(
      (value: T | T[] | null) => {
        if (!isControlled) setInternalSelected(value)
        onChangeProp(value)
      },
      [isControlled, onChangeProp],
    )

    if (props.asBottomSheet || props.mobileMode === 'sheet') {
      return <MobilePicker {...(props as any)} selected={selected} onChange={onChange} />
    }

    const hasError = Boolean(error)
    const [query, setQuery] = useState('')
    const debouncedQuery = useDebounce(query, 500)
    const [optionsLoading, setOptionsLoading] = useState(false)

    // Normalize options from options prop or groups prop
    const allOptions = useMemo(() => {
      if (groups?.length) {
        return groups.flatMap((g) => g.options)
      }
      return options
    }, [groups, options])
    const shouldShowTypeToSearch = async && !query && !optionsLoading && allOptions.length === 0
    const currentSize = sizeClasses[size] || sizeClasses.md

    const baseInputClass = useMemo(
      () => buildInputClass('', { disabled, hasError, size }),
      [disabled, hasError, size],
    )

    // The arrow that opens the list is a button of its own, so it needs a name: the field's
    // label when it's text, else its name, else a generic one.
    const toggleLabel = labels.showOptions(
      typeof label === 'string' && label ? label : typeof name === 'string' && name ? name : '',
    )
    const chevronIconClass = useMemo(
      () =>
        buildClassName(
          currentSize.icon,
          'stroke-gray-500 group-data-[hover]:stroke-gray-800',
          'dark:stroke-gray-300 dark:group-data-[hover]:stroke-gray-100',
          disabled && 'dark:stroke-gray-600 stroke-gray-400',
        ),
      [currentSize.icon, disabled],
    )

    const inputRef = useRef<HTMLInputElement>(null)
    const toggleRef = useRef<HTMLButtonElement>(null)
    // The list opens when the field gains focus (immediate). After choosing,
    // focus stays on the field, so the next tap brought no new focus and the
    // list stayed shut. A tap on a field that already had focus opens it.
    const hadFocusOnPress = useRef(false)
    const openOnTap = {
      onPointerDown: () => {
        hadFocusOnPress.current = document.activeElement === inputRef.current
      },
      onClick: () => {
        const closed = inputRef.current?.getAttribute('aria-expanded') !== 'true'
        if (hadFocusOnPress.current && closed && !disabled) toggleRef.current?.click()
        hadFocusOnPress.current = false
      },
    }
    const containerRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(forwardedRef, () => inputRef.current!, [inputRef])

    // Headless UI anchors the menu to the <input>. With chips (multiple) that is only the
    // space after them, so the menu would start mid-field and be as narrow as that gap.
    // Size and offset it to the whole field instead.
    const fieldRef = useRef<HTMLDivElement>(null)
    const [fieldAnchor, setFieldAnchor] = useState<{ width: number; offset: number } | null>(null)
    useLayoutEffect(() => {
      const field = fieldRef.current
      const input = inputRef.current
      if (!multiple || !field || !input || typeof ResizeObserver === 'undefined') return
      const measure = () => {
        const fieldBox = field.getBoundingClientRect()
        const inputBox = input.getBoundingClientRect()
        const next = { width: fieldBox.width, offset: fieldBox.left - inputBox.left }
        setFieldAnchor((prev) =>
          prev && prev.width === next.width && prev.offset === next.offset ? prev : next,
        )
      }
      measure()
      // The input moves and shrinks as chips are added or wrap; the field resizes with its container.
      const observer = new ResizeObserver(measure)
      observer.observe(field)
      observer.observe(input)
      return () => observer.disconnect()
    }, [multiple])

    const filteredOptions = useMemo(() => {
      if (query === '' || async) return allOptions
      return allOptions.filter((opt) => {
        const lbl = typeof opt === 'string' ? opt : (opt as BaseOption)[labelKey]
        return lbl?.toLowerCase().includes(query.toLowerCase())
      })
    }, [allOptions, query, async, labelKey])

    const filteredGroups = useMemo(() => {
      if (!groups?.length) return null
      if (query === '' || async) return groups

      return groups
        .map((g) => ({
          ...g,
          options: g.options.filter((opt) => {
            const lbl = typeof opt === 'string' ? opt : (opt as BaseOption)[labelKey]
            return lbl?.toLowerCase().includes(query.toLowerCase())
          }),
        }))
        .filter((g) => g.options.length > 0)
    }, [groups, query, async, labelKey])

    const getDisplayValue = useCallback(
      (opt: T) => {
        return typeof opt === 'string' ? opt : opt[labelKey]
      },
      [labelKey],
    )

    const getValue = useCallback(
      (opt: T) => {
        return typeof opt === 'string' ? opt : opt[valueKey]
      },
      [valueKey],
    )

    const createFreeTextOption = useCallback(
      (text: string): T => {
        const sample = allOptions[0] || (Array.isArray(selected) ? selected[0] : selected)
        if (
          typeof sample === 'string' ||
          (!sample && typeof labelKey === 'string' && labelKey === 'label')
        ) {
          return text as unknown as T
        }
        return {
          [labelKey]: text,
          [valueKey]: text,
        } as unknown as T
      },
      [allOptions, selected, labelKey, valueKey],
    )

    const handleFreeTextCommit = useCallback(
      (queryText: string) => {
        const trimmed = queryText.trim()
        if (!trimmed) return

        const existing = allOptions.find((opt) => {
          const display = getDisplayValue(opt)
          return display?.toLowerCase() === trimmed.toLowerCase()
        })

        const valueToCommit = existing || createFreeTextOption(trimmed)

        if (multiple) {
          const current = isArray(selected) ? selected : []
          const alreadySelected = current.some(
            (item) => getDisplayValue(item)?.toLowerCase() === trimmed.toLowerCase(),
          )
          if (!alreadySelected) {
            if (maxSelection && current.length >= maxSelection) return
            onChange([...current, valueToCommit] as unknown as T[])
          }
          setQuery('')
        } else {
          onChange(valueToCommit)
          setQuery('')
        }
      },
      [
        allOptions,
        getDisplayValue,
        createFreeTextOption,
        multiple,
        selected,
        maxSelection,
        onChange,
      ],
    )

    const removeSelection = useCallback(
      (idx: number) => {
        if (!isArray(selected)) return
        const next = [...selected]
        next.splice(idx, 1)
        onChange(next)
        inputRef.current?.focus()
      },
      [selected, onChange],
    )

    const handleOnChangeInternal = useCallback(
      (value: T | T[] | null) => {
        if (value === null) {
          onChange(multiple ? ([] as T[]) : null)
          setQuery('')
          return
        }

        if (multiple && Array.isArray(value) && maxSelection && value.length > maxSelection) {
          return
        }

        onChange(value as T | T[])
        setQuery('')
      },
      [onChange, multiple, maxSelection],
    )

    const comboboxOnChangeWrapper = useCallback(
      (raw: unknown) => {
        if (raw === null || raw === undefined) {
          handleOnChangeInternal(null)
          return
        }

        if (Array.isArray(raw)) {
          const allNulls = raw.length > 0 && raw.every((v) => v === null)
          if (allNulls) {
            handleOnChangeInternal([] as unknown as T[])
            return
          }
          handleOnChangeInternal(raw as unknown as T[])
          return
        }

        handleOnChangeInternal(raw as unknown as T)
      },
      [handleOnChangeInternal],
    )

    const handleAddAndSelect = useCallback(
      async (valueToAdd: string) => {
        try {
          const result = await onAdd(valueToAdd)
          if (result) {
            handleOnChangeInternal(result as unknown as T)
          } else {
            handleOnChangeInternal(valueToAdd as unknown as T)
          }
        } catch (err) {
          console.error('onAdd handler error', err)
        }
      },
      [onAdd, handleOnChangeInternal],
    )

    const onSearchRef = useRef(props.onSearch)
    onSearchRef.current = props.onSearch

    // The query the options on show were searched for. Until it catches up
    // with what's typed, the options are another query's: they aren't offered,
    // so Enter (a barcode scanner's, say) can't pick one of them.
    const [settledQuery, setSettledQuery] = useState('')
    const searchPending = async && query !== settledQuery

    // The anchored panel's max-height is set by the anchor's size step, which runs after its flip
    // step and leaves the cap on the element. So once the panel opens below the field at a small
    // size (a spinner while searching), the results that follow are measured at that cap, never
    // overflow, never flip above, and scroll in the small box. Clearing the cap when the content
    // changes lets the next position measure the panel's real height and flip it if it must.
    const panelRef = useRef<HTMLElement | null>(null)
    const panelContent = `${optionsLoading || searchPending}:${filteredOptions.length}:${filteredGroups?.length ?? 0}`
    useLayoutEffect(() => {
      panelRef.current?.style.removeProperty('max-height')
    }, [panelContent])

    const handleSearch = useCallback(async (searchString: string) => {
      try {
        setOptionsLoading(true)
        await onSearchRef.current?.(searchString)
      } catch (err) {
        console.error('Error loading options:', err)
      } finally {
        setOptionsLoading(false)
        setSettledQuery(searchString)
      }
    }, [])

    // Async: search for each pause in typing, and once more with '' when the
    // query empties (cleared, picked or closed), so the owner can bring back
    // its unfiltered options instead of leaving the last matches up.
    const searchedFor = useRef('')
    useEffect(() => {
      if (!async || debouncedQuery === searchedFor.current) return
      searchedFor.current = debouncedQuery
      handleSearch(debouncedQuery)
    }, [debouncedQuery, async, handleSearch])

    const normalizedSelected = useMemo(() => {
      if (multiple) {
        if (Array.isArray(selected)) return selected
        if (selected !== null && selected !== undefined) return [selected as T]
        return [] as T[]
      } else {
        if (Array.isArray(selected)) return selected.length > 0 ? selected[0] : null
        return selected ?? null
      }
    }, [multiple, selected])

    const selectedValueSet = useMemo(() => {
      if (!normalizedSelected) return new Set<any>()
      if (Array.isArray(normalizedSelected)) {
        return new Set(normalizedSelected.map((s) => getValue(s)))
      }
      return new Set([getValue(normalizedSelected as T)])
    }, [normalizedSelected, getValue])

    const isAllSelected = useMemo(() => {
      if (!multiple || !Array.isArray(normalizedSelected) || !allOptions.length) return false
      return allOptions.length === normalizedSelected.length
    }, [multiple, normalizedSelected, allOptions])

    const handleToggleSelectAll = useCallback(() => {
      if (isAllSelected) {
        onChange([] as unknown as T[])
      } else {
        onChange(allOptions as unknown as T[])
      }
    }, [isAllSelected, onChange, allOptions])

    const hasLeftGroup = leftGroup != null && leftGroup !== undefined

    // Reserve room for the chevron (and the clear button when shown) so long values
    // don't run underneath them.
    const showClearButton = allowClear && !multiple && !isEmpty(normalizedSelected)
    const rightPaddingClass = showClearButton
      ? 'pe-16'
      : size === 'lg'
        ? 'pe-11'
        : size === 'sm'
          ? 'pe-9'
          : 'pe-10'

    const hasFreeTextOption = Boolean(
      allowFreeText &&
        query.trim() &&
        !allOptions.some(
          (opt) => getDisplayValue(opt)?.toLowerCase() === query.trim().toLowerCase(),
        ),
    )

    const hasAddOption = Boolean(!allowFreeText && allowAdd && query.trim())
    const hasGroupOptions = Boolean(filteredGroups && filteredGroups.length > 0)
    const hasFlatOptions = filteredOptions.length > 0

    const hasAnyOptionsToDisplay =
      hasFlatOptions || hasGroupOptions || hasFreeTextOption || hasAddOption

    const renderOptionItem = (option: T) => {
      const optVal = getValue(option)
      const isOptSelected = selectedValueSet.has(optVal)

      return (
        <ComboboxOption
          key={optVal}
          disabled={(option as BaseOption).disabled}
          value={option}
          className="group rounded-lg py-1.5 px-3 select-none data-[focus]:bg-gray-100 dark:data-[focus]:bg-white/10 data-disabled:opacity-50 cursor-pointer data-disabled:pointer-events-none"
        >
          {renderOption ? (
            renderOption(option, Boolean(isOptSelected))
          ) : (
            <div className="flex items-center justify-between gap-2 text-fg group-data-[selected]:text-primary-fg">
              <div className="min-w-0">
                <span className="block text-sm/6 break-words">{getDisplayValue(option)}</span>
                {optionDescription(option) && (
                  <span className="block text-xs text-gray-500 dark:text-gray-400 break-words">
                    {optionDescription(option)}
                  </span>
                )}
              </div>
              <CheckIcon className="invisible size-5 shrink-0 dark:stroke-gray-300 group-data-[selected]:visible" />
            </div>
          )}
        </ComboboxOption>
      )
    }

    return (
      <div
        className={buildClassName('group', hasError && 'has-error', containerClass)}
        ref={containerRef}
      >
        {label && (
          <div
            className={buildClassName(
              'flex items-center justify-between mb-1.5',
              labelWrapperClass,
            )}
          >
            <Label className={labelClass} htmlFor={id} aria-required={required}>
              {label}
            </Label>
            {labelHint && <TextContent xsmall>{labelHint}</TextContent>}
          </div>
        )}

        {readOnly ? (
          <>
            <input
              ref={inputRef}
              id={id}
              readOnly
              disabled={disabled}
              value={
                Array.isArray(normalizedSelected)
                  ? normalizedSelected.map((option) => getDisplayValue(option)).join(', ')
                  : normalizedSelected
                    ? getDisplayValue(normalizedSelected as T)
                    : ''
              }
              placeholder={placeholder}
              aria-invalid={hasError ? true : undefined}
              className={buildClassName(
                buildInputClass('', { disabled, readOnly: true, hasError, size }),
                'text-ellipsis',
                hasLeftGroup ? (size === 'lg' ? 'ps-12' : size === 'sm' ? 'ps-8' : 'ps-10') : '',
              )}
              data-testid="combobox-input"
            />
            {name &&
              (Array.isArray(normalizedSelected)
                ? normalizedSelected
                : normalizedSelected
                  ? [normalizedSelected as T]
                  : []
              ).map((option) => (
                <input
                  key={String(getValue(option))}
                  type="hidden"
                  name={multiple ? `${name}[]` : name}
                  value={String(getValue(option))}
                />
              ))}
          </>
        ) : (
          <Combobox
            multiple={multiple}
            immediate={immediate}
            name={name}
            value={normalizedSelected as any}
            onChange={comboboxOnChangeWrapper as any}
            onClose={() => setQuery('')}
            disabled={disabled}
            by={(a: any, b: any) => (a && b ? getValue(a) === getValue(b) : a === b)}
          >
            {multiple ? (
              <div
                className={buildClassName(
                  baseInputClass,
                  'flex flex-wrap gap-2 peer relative',
                  rightPaddingClass,
                  hasLeftGroup ? (size === 'lg' ? 'ps-12' : size === 'sm' ? 'ps-8' : 'ps-10') : '',
                )}
                ref={fieldRef}
              >
                {hasLeftGroup && (
                  <span
                    className={buildClassName(
                      'absolute left-0 top-0 h-full flex items-center justify-center text-muted',
                      currentSize.group,
                    )}
                  >
                    {leftGroup}
                  </span>
                )}

                {isArray(normalizedSelected) &&
                  normalizedSelected?.length > 0 &&
                  normalizedSelected.map((option, idx) => (
                    <Badge
                      key={`${getValue(option)}-${idx}`}
                      theme="secondary"
                      size={currentSize.badgeSize}
                      removable={!disabled}
                      onRemove={() => removeSelection(idx)}
                    >
                      {getDisplayValue(option)}
                    </Badge>
                  ))}

                <ComboboxInput
                  className="outline-none flex-1 placeholder:text-muted bg-transparent"
                  aria-label={name}
                  value={query}
                  autoComplete="off"
                  placeholder={normalizedSelected?.length ? '' : placeholder}
                  onChange={(e) => {
                    const val = e.target.value
                    if (allowFreeText && multiple && val.includes(',')) {
                      const parts = val.split(',')
                      parts.forEach((p) => {
                        if (p.trim()) handleFreeTextCommit(p.trim())
                      })
                      setQuery('')
                    } else {
                      setQuery(val)
                    }
                  }}
                  id={id}
                  ref={inputRef}
                  {...openOnTap}
                  onKeyDown={(e) => {
                    if (allowFreeText && (e.key === 'Enter' || e.key === ',') && query.trim()) {
                      e.preventDefault()
                      handleFreeTextCommit(query.replace(/,/g, ''))
                    } else if (multiple && e.key === 'Backspace' && !query) {
                      if (Array.isArray(normalizedSelected) && normalizedSelected.length > 0) {
                        removeSelection(normalizedSelected.length - 1)
                      }
                    }
                  }}
                  onBlur={() => {
                    if (allowFreeText && query.trim()) {
                      handleFreeTextCommit(query.replace(/,/g, ''))
                    }
                  }}
                  data-testid="combobox-input"
                />

                <ComboboxButton
                  ref={toggleRef}
                  aria-label={toggleLabel}
                  className="group absolute inset-y-0 right-0 px-2.5 flex items-center justify-center"
                  data-testid="combobox-button"
                >
                  <ChevronDownIcon className={chevronIconClass} />
                </ComboboxButton>
              </div>
            ) : (
              <div className="relative" ref={forwardedRef as any}>
                {hasLeftGroup && (
                  <span
                    className={buildClassName(
                      'absolute left-0 top-0 h-full flex items-center justify-center text-muted z-10',
                      currentSize.group,
                    )}
                  >
                    {leftGroup}
                  </span>
                )}

                <ComboboxInput
                  aria-label={name}
                  displayValue={(option: any) => (option ? getDisplayValue(option) : null)}
                  autoComplete="off"
                  placeholder={placeholder}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(e) => {
                    if (allowFreeText && e.key === 'Enter' && query.trim()) {
                      e.preventDefault()
                      handleFreeTextCommit(query)
                    }
                  }}
                  onBlur={() => {
                    if (allowFreeText && query.trim()) {
                      handleFreeTextCommit(query)
                    }
                  }}
                  onFocus={() => {
                    setQuery('')
                  }}
                  className={buildClassName(
                    baseInputClass,
                    'text-ellipsis',
                    // Not searchable: picked from the list, not typed into, so no text caret.
                    !searchable && 'cursor-pointer caret-transparent',
                    rightPaddingClass,
                    hasLeftGroup
                      ? size === 'lg'
                        ? 'ps-12'
                        : size === 'sm'
                          ? 'ps-8'
                          : 'ps-10'
                      : '',
                  )}
                  disabled={disabled}
                  id={id}
                  readOnly={!searchable}
                  ref={inputRef}
                  {...openOnTap}
                  data-testid="combobox-input"
                />

                {showClearButton && (
                  <Button
                    size="xs"
                    iconOnly
                    aria-label={labels.clearSelection}
                    theme="secondary"
                    variant="plain"
                    className="group absolute inset-y-0 right-8 h-6 top-2"
                    onClick={() => handleOnChangeInternal(multiple ? ([] as T[]) : null)}
                    disabled={disabled}
                    data-testid="combobox-clear-button"
                  >
                    <XIcon className="size-4 stroke-gray-500 dark:stroke-gray-300" />
                  </Button>
                )}

                <ComboboxButton
                  ref={toggleRef}
                  aria-label={toggleLabel}
                  className="group absolute inset-y-0 right-0 px-2.5 flex items-center justify-center"
                  data-testid="combobox-button"
                >
                  <ChevronDownIcon className={chevronIconClass} />
                </ComboboxButton>
              </div>
            )}

            <ComboboxOptions
              ref={panelRef}
              anchor={{ to: 'bottom start', gap: 5, padding: 8, offset: fieldAnchor?.offset ?? 0 }}
              as="div"
              modal={modalDropdown}
              // Matches the field width by default; min-width lets the panel grow wider than a narrow field.
              style={{
                ...(fieldAnchor ? { width: fieldAnchor.width } : undefined),
                ...(dropdownMinWidth != null ? { minWidth: dropdownMinWidth } : undefined),
              }}
              className={buildClassName(
                'w-[var(--input-width)] rounded-lg border border-line bg-surface-raised p-1 shadow-lg max-h-80 overflow-y-auto z-50 [--anchor-gap:var(--spacing-1)]',
                '[--anchor-max-height:20rem]',
                'origin-top border transition duration-200 ease-[cubic-bezier(0.4, 0.0, 0.2, 1)] data-[closed]:translate-y-[-15%] data-[closed]:opacity-0',
                REDUCED_MOTION_FADE,
                dropdownContainerClass,
              )}
              transition
              data-testid="combobox-options"
            >
              {/* Multi-Select "Select All" Action Bar */}
              {multiple && showSelectAll && allOptions.length > 0 && (
                <div className="pb-1 mb-1 border-b border-line-muted px-3 pt-1 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleToggleSelectAll}
                    className="text-xs font-semibold text-primary-fg hover:underline cursor-pointer"
                  >
                    {isAllSelected ? labels.deselectAll : labels.selectAll}
                  </button>
                  <span className="text-[11px] font-medium text-muted">
                    {Array.isArray(normalizedSelected) ? normalizedSelected.length : 0} of{' '}
                    {allOptions.length}
                  </span>
                </div>
              )}

              {optionsLoading || searchPending ? (
                <BodyText
                  data-testid="options-loading"
                  className="flex items-center justify-center py-2 px-3 select-none"
                >
                  <Loader size="sm" />
                </BodyText>
              ) : shouldShowTypeToSearch ? (
                <BodyText className="flex items-center justify-between py-2 px-3 select-none">
                  {labels.typeToSearch}
                </BodyText>
              ) : (
                <div>
                  {/* Render Free-Text Option if query does not match an option exactly */}
                  {allowFreeText &&
                    query.trim() &&
                    !allOptions.some(
                      (opt) => getDisplayValue(opt)?.toLowerCase() === query.trim().toLowerCase(),
                    ) && (
                      <ComboboxOption
                        key={`freetext-${query.trim()}`}
                        value={createFreeTextOption(query.trim()) as any}
                        className="group flex items-center gap-2 rounded-lg py-1.5 px-3 select-none text-sm data-[focus]:bg-primary-subtle text-primary-fg font-medium cursor-pointer w-full"
                        data-testid="freetext-option"
                      >
                        <span>Use "{query.trim()}"</span>
                      </ComboboxOption>
                    )}

                  {/* Render Grouped Options */}
                  {filteredGroups
                    ? filteredGroups.map((grp, gIdx) => (
                        <div key={gIdx}>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-muted px-3 py-1 select-none">
                            {grp.group}
                          </div>
                          {grp.options.map(renderOptionItem)}
                        </div>
                      ))
                    : /* Render Standard Flat Options */
                      filteredOptions.map(renderOptionItem)}

                  {!hasAnyOptionsToDisplay && Boolean(noOptionsText) && (
                    <div
                      data-testid="no-result-found"
                      className="flex items-center gap-2 py-1.5 px-3 select-none"
                    >
                      <TextContent muted small>
                        {noOptionsText}
                      </TextContent>
                      {Boolean(query.trim()) && (
                        <TextContent strong small>
                          "{query.trim()}"
                        </TextContent>
                      )}
                    </div>
                  )}

                  {/* Creatable option (allowAdd) - suppressed when allowFreeText is true */}
                  {!allowFreeText && allowAdd && Boolean(query.trim()) && (
                    <ComboboxOption
                      key={`add-${query.trim()}`}
                      value={query}
                      className="group rounded-lg py-1.5 px-3 cursor-pointer text-gray-700 dark:text-gray-300 data-[focus]:bg-gray-100 dark:data-[focus]:bg-gray-700"
                      onClick={() => void handleAddAndSelect(query)}
                    >
                      <div className="flex items-center gap-2">
                        <CirclePlusIcon className="size-4.5" />
                        <TextContent>
                          {addNewText} "{query}"
                        </TextContent>
                      </div>
                    </ComboboxOption>
                  )}
                </div>
              )}
            </ComboboxOptions>
          </Combobox>
        )}

        {showErrorMessage && error && (
          <div className="mt-1">
            <TextContent error small>
              {error}
            </TextContent>
          </div>
        )}

        {!error && helperText && (
          <div className="mt-1">
            <TextContent muted small>
              {helperText}
            </TextContent>
          </div>
        )}
      </div>
    )
  },
)

SelectBox.displayName = 'SelectBox'
