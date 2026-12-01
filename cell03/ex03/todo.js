var list = document.getElementById("ft_list");

function saveCookie() {
    var items = [];
    for (var i = 0; i < list.children.length; i++) {
        items.push(list.children[i].textContent);
    }
    var expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toUTCString();
    document.cookie = "todo=" + encodeURIComponent(JSON.stringify(items)) + "; expires=" + expires + "; path=/";
}

function addTodo(text, save) {
    var div = document.createElement("div");
    div.textContent = text;
    div.addEventListener("click", function () {
        if (confirm("Do you want to remove this to-do?")) {
            list.removeChild(div);
            saveCookie();
        }
    });
    list.insertBefore(div, list.firstChild);
    if (save) saveCookie();
}

function loadCookie() {
    var m = document.cookie.match(/(?:^|; )todo=([^;]*)/);
    if (!m) return;
    var items = JSON.parse(decodeURIComponent(m[1]));
    for (var i = items.length - 1; i >= 0; i--) {   // ย้อนกลับเพื่อให้ลำดับเดิมคงอยู่
        addTodo(items[i], false);
    }
}

document.getElementById("new").addEventListener("click", function () {
    var text = prompt("New TO DO:");
    if (text && text.trim() !== "") addTodo(text.trim(), true);
});

loadCookie();
