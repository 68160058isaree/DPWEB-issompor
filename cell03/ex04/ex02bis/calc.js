<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
$("#calc").submit(function (e) {
    e.preventDefault();
    var l = $("#left").val().trim(), r = $("#right").val().trim(), op = $("#op").val();
    if (!/^\d+$/.test(l) || !/^\d+$/.test(r)) { alert("Error :("); return; }
    var a = parseInt(l, 10), b = parseInt(r, 10), result;
    if ((op === "/" || op === "%") && b === 0) { alert("It's over 9000!"); console.log("It's over 9000!"); return; }
    switch (op) {
        case "+": result = a + b; break;
        case "-": result = a - b; break;
        case "*": result = a * b; break;
        case "/": result = a / b; break;
        case "%": result = a % b; break;
    }
    alert(result);
    console.log(result);
});
setInterval(function () { alert("Please, use me..."); }, 30000);
