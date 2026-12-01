var balloon = document.getElementById("balloon");
var colors = ["red", "green", "blue"];
var idx = 0;
var size = 200;

function render() {
    balloon.style.width = size + "px";
    balloon.style.height = size + "px";
    balloon.style.backgroundColor = colors[idx];
}

balloon.addEventListener("click", function () {
    size += 10;
    idx = (idx + 1) % 3;
    if (size > 420) {
        size = 200;
        idx = 0;
    }
    render();
});

balloon.addEventListener("mouseleave", function () {
    size = Math.max(200, size - 5);
    idx = (idx + 2) % 3;
    render();
});
