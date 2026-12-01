document.getElementById("btn").addEventListener("click", function () {
    var color = "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0");
    document.body.style.backgroundColor = color;
});
