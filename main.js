import LibraryView from './Views/LibraryView.js'
import LibraryController from './BLL/LibraryController.js'
import { addMockData } from './Utils/MockData.js'

const myLibrary = new LibraryController()
const view = new LibraryView(myLibrary)

addMockData(myLibrary)
view.displayBooks()