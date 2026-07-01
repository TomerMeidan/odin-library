
const STATUS_ENUM = {
    OK: 1,
    FAIL: 2
}

function OperationResult(title, message, status) {
    if (!new.target) {
        throw Error("You must use the 'new' operator to call the constructor");
    }

    this.title = title
    this.message = message
    this.status = status
}

function LibraryView(controller = new Library()) {

    if (!new.target) {
        throw Error("You must use the 'new' operator to call the constructor");
    }

    this.id = crypto.randomUUID()
    this.controller = controller

    this.displayBooks = function () {

        this.controller.getAllBooks().forEach((book) => {
            this.addRow(book)
        })

        const form = document.querySelector("form");

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const data = new FormData(form);
            const book = new Book(data.get("title"), data.get("author"), +data.get("pageNumber"), data.get("startedRead"))
            controller.addBook(book);
            let resp = this.addRow(book)

        });

        const table = document.querySelector('table');
        const addButton = document.querySelector('.add-book-button');

        const wrapper = document.createElement('div');
        wrapper.style.display = 'flex';
        wrapper.style.alignItems = 'flex-end'; // aligns button to bottom (last row)
        wrapper.style.gap = '10px';

        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
        wrapper.appendChild(addButton);
    }

    this.addRow = function (book) {
        const tbody = document.querySelector("table tbody");
        const row = tbody.insertRow();

        try {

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

        } catch (error) {

            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }

        return new OperationResult("", "", STATUS_ENUM.OK)

    }

    createDeleteButton = function () {
        const deleteButton = document.createElement('button')
        deleteButton.className = 'delete-book-button'
        deleteButton.textContent = 'Delete Book'

        deleteButton.addEventListener('click', (e) => {
            const tableRow = deleteButton.closest('tr');
            const title = tableRow.querySelector(".title-cell");
            const author = tableRow.querySelector(".author-cell")
            const userChoice = confirm(`Are you sure you want to delete the book ${title.textContent} by ${author.textContent}?`);

            if (userChoice) {
                console.log("User chose Yes (OK)");
                tableRow.remove();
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
            e.preventDefault();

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
            let index = controller.getAllBooks().findIndex((book) => book.id === id.textContent)

            if (index != -1) {
                const books = controller.getAllBooks();
                editForm.querySelector("#title").value = books[index].title
                editForm.querySelector("#author").value = books[index].author
                editForm.querySelector("#pageNumber").value = books[index].pages
                editForm.querySelector("#startedRead").value = books[index].startedRead.toLowerCase()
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
    this._books = []

    this.addBook = function (...options) {

        if (Object.getPrototypeOf(options[0]) === Book.prototype) {
            try {
                this._books.push(options[0])
                return new OperationResult("", "", STATUS_ENUM.OK)
            } catch (error) {
                return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
            }
        }

        try {
            let newBook = new Book(options[0].title, options[0].author, options[0].pages, options[0].startedRead)
            this._books.push(newBook)
            return new OperationResult("", "", STATUS_ENUM.OK)
        } catch (error) {
            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }
    }

    this.editBook = function (editedBook) {
        try {

            let index = this._books.findIndex((book) => book.id === editedBook.id)
            if (index !== -1) {
                this._books[index] = editedBook
            }
            return new OperationResult("", "", STATUS_ENUM.OK)
        } catch (error) {
            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }
    }

    this.getAllBooks = function () {
        return this._books;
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

myLibrary.addBook({ title: "GOT", author: "G RR M", pages: 500, startedRead: "Yes" })
myLibrary.addBook({ title: "Who am I?", author: "TM Mei", pages: 650, startedRead: "No" })
myLibrary.addBook(new Book("LOTR", "JRR T", 700, "No"))
myLibrary.addBook(new Book("BirdBox", "Some Guy", 300, "Yes"))

view.displayBooks()