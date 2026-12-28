/**
 * With "reduce motion" on, an element that slides or zooms in only fades: these cancel its
 * translate and scale, and its opacity transition still shows it appearing and leaving.
 * Each comes twice: a `data-[closed]:` utility outranks a plain one (its selector adds the
 * attribute), so the closed state needs its own.
 */
export const REDUCED_MOTION_FADE =
  'motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:scale-100 ' +
  'motion-reduce:data-[closed]:translate-x-0 motion-reduce:data-[closed]:translate-y-0 motion-reduce:data-[closed]:scale-100'
