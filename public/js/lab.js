const recordBox = document.getElementById("staffRecord");
if (recordBox) {
  const id = new URLSearchParams(location.search).get("id") || recordBox.dataset.defaultId || "12";
  fetch("/lab/shop-login/record?id=" + encodeURIComponent(id))
    .then((res) => res.json())
    .then((data) => {
      recordBox.textContent = JSON.stringify(data, null, 2);
    });
}
