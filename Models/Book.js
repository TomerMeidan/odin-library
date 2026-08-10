class Book {

    constructor(title, author, pages, startedRead, id = crypto.randomUUID()) {
        this.id = id
        this.title = title
        this.author = author
        this.pages = pages
        this.startedRead = startedRead
    }
}

export default Book;