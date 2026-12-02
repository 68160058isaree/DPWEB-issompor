<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
var colors = ["red", "green", "blue"], idx = 0, size = 200;
function render() {
    $("#balloon").css({ width: size, height: size, "background-color": colors[idx] });
}
$("#balloon").click(function () {
    size += 10; idx = (idx + 1) % 3;
    if (size > 420) { size = 200; idx = 0; }
    render();
}).mouseleave(function () {
    size = Math.max(200, size - 5); idx = (idx + 2) % 3;
    render();
});
