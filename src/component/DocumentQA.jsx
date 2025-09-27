// frontend/src/components/DocumentQA.jsx
import React, { useState } from 'react';
import axios from 'axios';
import FileUpload from './FileUpload'; // Your existing component

const DocumentQA = () => {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [documentProcessed, setDocumentProcessed] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [documentId, setDocumentId] = useState(null);

    // This gets called when your FileUpload component successfully uploads
    const handleFileProcessed = async (uploadResponse) => {
        setProcessing(true);
        try {
            // Get the extracted text from your upload response
            const { extractedText, fileName, documentId } = uploadResponse;
            if (!extractedText) {
                alert('No text extracted from file');
            }
            //   const docId = 'doc-' + Date.now();

            // Process the extracted text for embeddings
            const processResponse = await axios.post('http://localhost:5000/api/process-document', {
                text: extractedText,
                documentId: documentId
            });

            console.log('Process response:', processResponse.data); 

            setDocumentId(documentId);
            setDocumentProcessed(true);
            alert(`Document "${fileName}" processed! You can now ask questions.`);
        } catch (error) {
            alert('Error processing document for Q&A');
            console.error(error);
        } finally {
            setProcessing(false);
        }
    };

    const askQuestion = async () => {
        if (!documentId) {
            alert('Please upload and process a document first');
            return;
        }

        try {
            const response = await axios.post('http://localhost:5000/api/ask-question', {
                question: question,
                documentId: documentId
            });
            setAnswer(response.data.answer);
        } catch (error) {
            alert('Error asking question');
            console.error(error);
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h2>Document Q&A System</h2>

            {/* Step 1: Use your existing file upload */}
            <div style={{ marginBottom: '20px' }}>
                <h3>1. Upload your document:</h3>
                <FileUpload onFileProcessed={handleFileProcessed} />
                {processing && <p>Processing document for Q&A...</p>}
            </div>

            {/* Step 2: Ask questions (only show after document is processed) */}
            {documentProcessed && (
                <div style={{ marginBottom: '20px' }}>
                    <h3>2. Ask a question about your document:</h3>
                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="What would you like to know about the document?"
                        style={{ width: '500px', padding: '8px' }}
                    />
                    <button onClick={askQuestion} disabled={!question}>
                        Ask Question
                    </button>
                </div>
            )}

            {answer && (
                <div style={{ backgroundColor: '#f0f0f0', padding: '15px', borderRadius: '5px' }}>
                    <h3>Answer:</h3>
                    <p>{answer}</p>
                </div>
            )}
        </div>
    );
};

export default DocumentQA;