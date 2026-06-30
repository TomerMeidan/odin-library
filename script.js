
function LibraryView(controller = new Library()) {

    if (!new.target) {
        throw Error("You must use the 'new' operator to call the constructor");
    }

    this.id = crypto.randomUUID()
    this.controller = controller

    this.displayBooks = function () {

        this.controller.books.forEach((book) => {
            this.addRow(book)
        })

        const form = document.querySelector("form");

        form.addEventListener("submit", (e) => {
            e.preventDefault(); // stop the page from navigating/reloading

            const data = new FormData(form);
            const book = new Book(data.get("title"), data.get("author"), +data.get("pageNumber"), data.get("startedRead"))
            controller.books.push(book)
            this.addRow(book)

        });

    }

    this.addRow = function (book) {
        const tbody = document.querySelector("table tbody");
        const row = tbody.insertRow();

        let idCell = row.insertCell();

        idCell.textContent = book.id;
        idCell.hidden = true;
        idCell.className = "id-cell"

        let titleCell = row.insertCell();
        titleCell.textContent = book.title;
        titleCell.className = "title-cell"

        let authorCell = row.insertCell();
        authorCell.textContent = book.author;
        authorCell.className = "author-cell"

        let pagesCell = row.insertCell();
        pagesCell.textContent = book.pages;
        pagesCell.className = "pages-cell"

        let startedReadCell = row.insertCell();
        startedReadCell.textContent = book.startedRead;
        startedReadCell.className = "started-read-cell"

        row.insertCell().append(createEditButton(), createDeleteButton())

    }

    createDeleteButton = function () {
        const deleteButton = document.createElement('button')
        deleteButton.className = 'delete-book-button'
        deleteButton.textContent = 'Delete Book'

        deleteButton.addEventListener('click', (e) => {

            const userChoice = confirm(`Are you sure you want to delete this book?`);

            if (userChoice) {
                console.log("User chose Yes (OK)");
                deleteButton.closest('tr').remove();
            }

        })

        return deleteButton
    }

    createEditButton = function () {

        const editButton = document.createElement('button')
        editButton.textContent = "Edit Book"
        editButton.className = "edit-book-button"

        const body = document.querySelector("body")
        const addDialog = document.querySelector('#add-book-dialog')
        const copy = addDialog.cloneNode(true);
        const editForm = copy.querySelector("form");
        const closeButton = copy.querySelector(".close-button")

        editForm.addEventListener("submit", (e) => {
            e.preventDefault(); // stop the page from navigating/reloading

            const data = new FormData(editForm);
            const tr = editButton.closest('tr')
            const oldId = tr.querySelector(".id-cell")
            const book = new Book(data.get("title"), data.get("author"), +data.get("pageNumber"), data.get("startedRead"), oldId.textContent)

            tr.querySelector(".title-cell").textContent = book.title;
            tr.querySelector(".author-cell").textContent = `${book.author}`;
            tr.querySelector(".pages-cell").textContent = book.pages;
            tr.querySelector(".started-read-cell").textContent = book.startedRead;

            controller.editBook(book)

        });

        copy.id = `edit-book-dialog ${crypto.randomUUID()}`
        body.appendChild(copy)
        copy.hidden = true;

        editButton.addEventListener('click', (e) => {
            copy.hidden = false;
            const tr = editButton.parentNode.parentNode;
            const id = tr.querySelector(".id-cell")
            let index = controller.books.findIndex((book) => book.id === id.textContent)

            if (index != -1) {
                editForm.querySelector("#title").value = controller.books[index].title
                editForm.querySelector("#author").value = controller.books[index].author
                editForm.querySelector("#pageNumber").value = controller.books[index].pages
                editForm.querySelector("#startedRead").value = controller.books[index].startedRead.toLowerCase()
            }

            editButton.setAttribute("commandfor", copy.id)
            editButton.setAttribute("command", "show-modal")
            closeButton.setAttribute("commandfor", copy.id)
            closeButton.setAttribute("command", "close")
        })

        return editButton
    }

}

function Library() {
    if (!new.target) {
        throw Error("You must use the 'new' operator to call the constructor");
    }

    this.id = crypto.randomUUID()
    this.books = []

    this.addBookToLibrary = function (title, author, pages, startedRead) {

        let newBook = new Book(title, author, pages, startedRead)
        this.books.push(newBook)
    }

    this.editBook = function (editedBook) {
        let index = this.books.findIndex((book) => book.id === editedBook.id)
        if (index !== -1) {
            this.books[index] = editedBook
        }
    }

}

function Book(title, author, pages, startedRead, id = crypto.randomUUID()) {

    if (!new.target) {
        throw Error("You must use the 'new' operator to call the constructor");
    }

    this.id = id
    this.title = title
    this.author = author
    this.pages = pages
    this.startedRead = startedRead
}


const myLibrary = new Library()
const view = new LibraryView(myLibrary)

myLibrary.addBookToLibrary("GOT", "G RR M", 500, "Yes")
myLibrary.addBookToLibrary("LOTR", "JRR T", 700, "No")
myLibrary.addBookToLibrary("BirdBox", "Some Guy", 300, "Yes")
myLibrary.addBookToLibrary("Who am I?", "TM Mei", 650, "No")

view.displayBooks()