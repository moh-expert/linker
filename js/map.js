const map = L.map('map').setView([34, 9], 3);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
.addTo(map);

fetch("https://tracker.abdellaoui-ahmed-officiel.workers.dev/logs")
  .then(r => r.json())
  .then(data => {
    data.forEach(e => {
      fetch(`https://ipapi.co/${e.ip}/json/`)
        .then(r => r.json())
        .then(loc => {
          if (!loc.latitude) return;
          L.marker([loc.latitude, loc.longitude])
            .addTo(map)
            .bindPopup(e.country);
        });
    });
});
