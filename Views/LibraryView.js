import LibraryController from '../BLL/LibraryController.js'
import OperationResult from '../Utils/OperationResult.js'
import { STATUS_ENUM } from '../Utils/Enums.js'
import Book from '../Models/Book.js'

class LibraryView {

    #controller = null
    #id = null

    constructor(controller = new LibraryController()) {
        this.#id = crypto.randomUUID()
        this.#controller = controller
    }

    displayBooks() {

        this.#controller.getAllBooks().forEach((book) => {
            this.addRow(book)
        })

        const form = document.querySelector("form");

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const data = new FormData(form);
            const book = new Book(data.get("title"), data.get("author"), +data.get("pageNumber"), data.get("startedRead"))
            this.#controller.addBook(book);
            let resp = this.addRow(book)

        });

        const sortForm = document.querySelector("#sort-form");

        sortForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const data = new FormData(sortForm);
            this.#controller.sortBooks(data);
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

    addRow(book) {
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

            row.insertCell().append(this.createEditButton(), this.createDeleteButton())

        } catch (error) {

            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }

        return new OperationResult("", "", STATUS_ENUM.OK)

    }

    createDeleteButton() {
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

    createEditButton() {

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

            this.#controller.editBook(book)

        });

        copy.id = `edit-book-dialog ${crypto.randomUUID()}`
        body.appendChild(copy)
        copy.hidden = true;

        editButton.addEventListener('click', (e) => {
            copy.hidden = false;
            const tr = editButton.parentNode.parentNode;
            const id = tr.querySelector(".id-cell")
            let index = this.#controller.getAllBooks().findIndex((book) => book.id === id.textContent)

            if (index != -1) {
                const books = this.#controller.getAllBooks();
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

export default LibraryView;