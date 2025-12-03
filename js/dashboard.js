async function load() {
  const res = await fetch("https://tracker.abdellaoui-ahmed-officiel.workers.dev/logs");
  const data = await res.json();

  data.forEach(e => {
    document.getElementById("logs").innerHTML += `
      <p>${e.time} | ${e.country} | ${e.ua}</p>
    `;
  });
}

load();
