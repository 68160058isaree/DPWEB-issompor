<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
$("#btn").click(function () {
    var color = "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0");
    $("body").css("background-color", color);
});
