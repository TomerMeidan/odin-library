import Book from '../Models/Book.js'
import OperationResult from '../Utils/OperationResult.js'
import { STATUS_ENUM } from '../Utils/Enums.js'

class LibraryController {

    #_id = crypto.randomUUID()
    #_books = []

    addBook(...options) {

        if (Object.getPrototypeOf(options[0]) === Book.prototype) {
            try {
                this.#_books.push(options[0])
                return new OperationResult("", "", STATUS_ENUM.OK)
            } catch (error) {
                return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
            }
        }

        try {
            let newBook = new Book(options[0].title, options[0].author, options[0].pages, options[0].startedRead)
            this.#_books.push(newBook)
            return new OperationResult("", "", STATUS_ENUM.OK)
        } catch (error) {
            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }
    }

    editBook(editedBook) {
        try {

            let index = this.#_books.findIndex((book) => book.id === editedBook.id)
            if (index !== -1) {
                this.#_books[index] = editedBook
            }
            return new OperationResult("", "", STATUS_ENUM.OK)
        } catch (error) {
            return new OperationResult(error.name, error.message, STATUS_ENUM.FAIL)
        }
    }

    getAllBooks() {
        return this.#_books;
    }

    sortBooks(...options) {
        let data = options[0]
        let field = data.get('sortField')
        let sortBy = data.get('sortBy');

        this.#_books = this.#_books.sort((a, b) => {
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

export default LibraryController;