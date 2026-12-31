// Each operation has its own zero-based scale. Keep the table as the data source.
for (const table of document.querySelectorAll('.timings table')) {
  const rows = [...table.rows].slice(1)
  for (let i = 1; i < table.rows[0].cells.length; i++) {
    const cells = rows.map(row => row.cells[i])
    const values = cells.map(cell => Number(cell.textContent))
    const max = Math.max(...values)
    if (!(max > 0)) continue
    cells.forEach((cell, index) => {
      cell.style.setProperty('--width', 100 * values[index] / max + '%')
      cell.classList.add('duration')
    })
  }
}
