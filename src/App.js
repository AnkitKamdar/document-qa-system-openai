import logo from './logo.svg';
import './App.css';
// import FileUpload from './component/FileUpload';
// import UpdatedDocumentQA from './component/UpdatedDocumentQA';
import DocumentQAEnhanced from './component/DocumentQAEnhanced';
function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>document upload</h1>
      </header>
      {/* <UpdatedDocumentQA /> */}
      <DocumentQAEnhanced />
    </div>
  );
}

export default App;
