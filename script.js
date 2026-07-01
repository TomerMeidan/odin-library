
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

        const sortForm = document.querySelector("#sort-form");

        sortForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const data = new FormData(sortForm);
            controller.sortBooks(data);
            const tbody = document.querySelector("table tbody");
            tbody.replaceChildren();
            this.displayBooks();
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
        const row = tbody.insertRow(0);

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

    this.sortBooks = function (...options) {
        let data = options[0]
        let field = data.get('sortField')
        let sortBy = data.get('sortBy');

        this._books = this._books.sort((a, b) => {
            let fieldA = a[`${field}`]
            let fieldB = b[`${field}`]

            if (sortBy === 'start') {
                if (field === 'pages') return +fieldA - (+fieldB)
                return fieldA.localeCompare(fieldB)
            }
            if (field === 'pages') return +fieldB - (+fieldA)
            return fieldB.localeCompare(fieldA)
        })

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


myLibrary.addBook({ title: "The Hobbit", author: "J.R.R. Tolkien", pages: 310, startedRead: "Yes" })
myLibrary.addBook({ title: "1984", author: "George Orwell", pages: 328, startedRead: "Yes" })
myLibrary.addBook({ title: "Brave New World", author: "Aldous Huxley", pages: 311, startedRead: "No" })
myLibrary.addBook({ title: "Fahrenheit 451", author: "Ray Bradbury", pages: 256, startedRead: "Yes" })
myLibrary.addBook({ title: "Dune", author: "Frank Herbert", pages: 412, startedRead: "No" })
myLibrary.addBook({ title: "Neuromancer", author: "William Gibson", pages: 271, startedRead: "No" })
myLibrary.addBook({ title: "Snow Crash", author: "Neal Stephenson", pages: 470, startedRead: "Yes" })
myLibrary.addBook({ title: "Foundation", author: "Isaac Asimov", pages: 244, startedRead: "Yes" })
myLibrary.addBook({ title: "Hyperion", author: "Dan Simmons", pages: 482, startedRead: "No" })
myLibrary.addBook({ title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", pages: 304, startedRead: "No" })
myLibrary.addBook({ title: "Ender's Game", author: "Orson Scott Card", pages: 324, startedRead: "Yes" })
myLibrary.addBook({ title: "The Martian", author: "Andy Weir", pages: 369, startedRead: "Yes" })
myLibrary.addBook({ title: "Project Hail Mary", author: "Andy Weir", pages: 476, startedRead: "No" })
myLibrary.addBook({ title: "Ready Player One", author: "Ernest Cline", pages: 374, startedRead: "Yes" })
myLibrary.addBook({ title: "The Name of the Wind", author: "Patrick Rothfuss", pages: 662, startedRead: "No" })
myLibrary.addBook({ title: "A Game of Thrones", author: "George R.R. Martin", pages: 694, startedRead: "Yes" })
myLibrary.addBook({ title: "The Way of Kings", author: "Brandon Sanderson", pages: 1007, startedRead: "No" })
myLibrary.addBook({ title: "Mistborn", author: "Brandon Sanderson", pages: 541, startedRead: "Yes" })
myLibrary.addBook({ title: "The Lies of Locke Lamora", author: "Scott Lynch", pages: 499, startedRead: "No" })
myLibrary.addBook({ title: "American Gods", author: "Neil Gaiman", pages: 465, startedRead: "Yes" })
myLibrary.addBook({ title: "Good Omens", author: "Gaiman & Pratchett", pages: 288, startedRead: "Yes" })
myLibrary.addBook({ title: "The Colour of Magic", author: "Terry Pratchett", pages: 288, startedRead: "No" })
myLibrary.addBook({ title: "The Fellowship of the Ring", author: "J.R.R. Tolkien", pages: 423, startedRead: "Yes" })
myLibrary.addBook({ title: "The Two Towers", author: "J.R.R. Tolkien", pages: 352, startedRead: "No" })
myLibrary.addBook({ title: "The Return of the King", author: "J.R.R. Tolkien", pages: 416, startedRead: "No" })
myLibrary.addBook({ title: "The Silmarillion", author: "J.R.R. Tolkien", pages: 365, startedRead: "No" })
myLibrary.addBook({ title: "Pride and Prejudice", author: "Jane Austen", pages: 279, startedRead: "Yes" })
myLibrary.addBook({ title: "Jane Eyre", author: "Charlotte Brontë", pages: 500, startedRead: "No" })
myLibrary.addBook({ title: "Wuthering Heights", author: "Emily Brontë", pages: 416, startedRead: "No" })
myLibrary.addBook({ title: "Moby-Dick", author: "Herman Melville", pages: 635, startedRead: "No" })
myLibrary.addBook({ title: "The Great Gatsby", author: "F. Scott Fitzgerald", pages: 180, startedRead: "Yes" })
myLibrary.addBook({ title: "To Kill a Mockingbird", author: "Harper Lee", pages: 281, startedRead: "Yes" })
myLibrary.addBook({ title: "The Catcher in the Rye", author: "J.D. Salinger", pages: 277, startedRead: "Yes" })
myLibrary.addBook({ title: "Crime and Punishment", author: "Fyodor Dostoevsky", pages: 671, startedRead: "No" })
myLibrary.addBook({ title: "The Brothers Karamazov", author: "Fyodor Dostoevsky", pages: 796, startedRead: "No" })
myLibrary.addBook({ title: "War and Peace", author: "Leo Tolstoy", pages: 1225, startedRead: "No" })
myLibrary.addBook({ title: "Anna Karenina", author: "Leo Tolstoy", pages: 864, startedRead: "No" })
myLibrary.addBook({ title: "One Hundred Years of Solitude", author: "Gabriel García Márquez", pages: 417, startedRead: "Yes" })
myLibrary.addBook({ title: "The Road", author: "Cormac McCarthy", pages: 287, startedRead: "Yes" })
myLibrary.addBook({ title: "Blood Meridian", author: "Cormac McCarthy", pages: 351, startedRead: "No" })
myLibrary.addBook({ title: "Slaughterhouse-Five", author: "Kurt Vonnegut", pages: 275, startedRead: "Yes" })
myLibrary.addBook({ title: "Cat's Cradle", author: "Kurt Vonnegut", pages: 306, startedRead: "No" })
myLibrary.addBook({ title: "Catch-22", author: "Joseph Heller", pages: 453, startedRead: "No" })
myLibrary.addBook({ title: "The Handmaid's Tale", author: "Margaret Atwood", pages: 311, startedRead: "Yes" })
myLibrary.addBook({ title: "Never Let Me Go", author: "Kazuo Ishiguro", pages: 288, startedRead: "No" })
myLibrary.addBook({ title: "The Shining", author: "Stephen King", pages: 447, startedRead: "Yes" })
myLibrary.addBook({ title: "It", author: "Stephen King", pages: 1138, startedRead: "No" })
myLibrary.addBook({ title: "11/22/63", author: "Stephen King", pages: 849, startedRead: "No" })
myLibrary.addBook(new Book("The Girl with the Dragon Tattoo", "Stieg Larsson", 672, "Yes"))
myLibrary.addBook(new Book("Gone Girl", "Gillian Flynn", 415, "No"))


view.displayBooks()