// Incorporated cities and towns in the nine Bay Area counties.
const cities = [
  'San Francisco', 'Oakland', 'San Jose', 'Berkeley', 'Palo Alto',
  'Pinole', 'Alameda', 'Albany', 'American Canyon', 'Antioch',
  'Atherton', 'Belmont', 'Belvedere', 'Benicia', 'Brentwood',
  'Brisbane', 'Burlingame', 'Calistoga', 'Campbell', 'Clayton',
  'Cloverdale', 'Colma', 'Concord', 'Corte Madera', 'Cotati',
  'Cupertino', 'Daly City', 'Danville', 'Dixon', 'Dublin',
  'East Palo Alto', 'El Cerrito', 'Emeryville', 'Fairfax', 'Fairfield',
  'Foster City', 'Fremont', 'Gilroy', 'Half Moon Bay', 'Hayward',
  'Healdsburg', 'Hercules', 'Hillsborough', 'Lafayette', 'Larkspur',
  'Livermore', 'Los Altos', 'Los Altos Hills', 'Los Gatos', 'Martinez',
  'Menlo Park', 'Mill Valley', 'Millbrae', 'Milpitas', 'Monte Sereno',
  'Moraga', 'Morgan Hill', 'Mountain View', 'Napa', 'Newark',
  'Novato', 'Oakley', 'Orinda', 'Pacifica', 'Petaluma',
  'Piedmont', 'Pittsburg', 'Pleasant Hill', 'Pleasanton', 'Portola Valley',
  'Redwood City', 'Richmond', 'Rio Vista', 'Rohnert Park', 'Ross',
  'St. Helena', 'San Anselmo', 'San Bruno', 'San Carlos', 'San Leandro',
  'San Mateo', 'San Pablo', 'San Rafael', 'San Ramon', 'Santa Clara',
  'Santa Rosa', 'Saratoga', 'Sausalito', 'Sebastopol', 'Sonoma',
  'South San Francisco', 'Suisun City', 'Sunnyvale', 'Tiburon', 'Union City',
  'Vacaville', 'Vallejo', 'Walnut Creek', 'Windsor', 'Woodside',
  'Yountville'
]
const pacific = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Los_Angeles', timeStyle: 'medium'
})
const time = document.querySelector('time')
const city = document.querySelector('.city')
const reducedClockMotion = matchMedia('(prefers-reduced-motion: reduce)')
const digits = Array.from('00:00:00', () => document.createElement('span'))
time.append(...digits)

function roll(slot, value, duration){
  if(slot.textContent === value) return
  const previous = slot.lastElementChild?.textContent || slot.textContent
  if(!previous || reducedClockMotion.matches || document.hidden){
    slot.textContent = value
    return
  }
  const strip = document.createElement('span')
  strip.textContent = previous+'\n'+value
  slot.replaceChildren(strip)
  const animation = strip.animate(
    [{transform:'translateY(0)'},{transform:'translateY(-50%)'}],
    {duration, easing:'cubic-bezier(.22,.7,.2,1)',fill:'forwards'}
  )
  animation.onfinish = ()=>{
    if(strip.parentNode===slot) slot.textContent = value
  }
}

const started = Math.floor(Date.now()/1000)
function tick(){
  const now = new Date()
  const seconds = Math.floor(now.getTime()/1000)-started
  const index = Math.floor(seconds/3)
  roll(city,cities[(index%cities.length+cities.length)%cities.length],560)
  const clock = pacific.format(now)
  time.setAttribute('aria-label',clock+' Pacific time')
  time.dateTime = clock
  digits.forEach((slot,i)=>roll(slot,clock[i],260))
  setTimeout(tick,1000-Date.now()%1000)
}
tick()
