const markPaths = [
  'M32 4V14',
  'M32 14C32 20 24 17 22 23',
  'M32 14C32 20 40 17 42 23',
  'M24 28Q32 22 40 28',
  'M21 35Q32 28 43 35',
  'M18 42Q32 33 46 42',
  'M15 49Q32 40 49 49',
  'M12 57Q32 46 52 57',
  'M11 64Q32 54 53 64',
  'M11 71Q32 62 53 71',
  'M11 78Q32 70 53 78',
]

export function IcdboMark() {
  return (
    <span className="icdbo-float" role="img" aria-label="ICDBO Data Analytics">
      <svg viewBox="0 0 64 84" aria-hidden="true">
        <g className="icdbo-mark-depth">
          {markPaths.map((path, index) => <path key={index} d={path} />)}
        </g>
        <g className="icdbo-mark-face">
          {markPaths.map((path, index) => <path key={index} d={path} />)}
        </g>
      </svg>
    </span>
  )
}
