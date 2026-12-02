<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
var $list = $("#ft_list");

function saveCookie() {
    var items = $list.children().map(function () { return $(this).text(); }).get();
    var expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toUTCString();
    document.cookie = "todo=" + encodeURIComponent(JSON.stringify(items)) + "; expires=" + expires + "; path=/";
}

function addTodo(text, save) {
    var $div = $("<div>").text(text).click(function () {
        if (confirm("Do you want to remove this to-do?")) {
            $(this).remove();
            saveCookie();
        }
    });
    $list.prepend($div);
    if (save) saveCookie();
}

var m = document.cookie.match(/(?:^|; )todo=([^;]*)/);
if (m) {
    var items = JSON.parse(decodeURIComponent(m[1]));
    for (var i = items.length - 1; i >= 0; i--) addTodo(items[i], false);
}

$("#new").click(function () {
    var text = prompt("New TO DO:");
    if (text && text.trim() !== "") addTodo(text.trim(), true);
});
