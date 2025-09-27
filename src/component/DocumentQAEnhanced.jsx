// frontend/src/components/DocumentQA.jsx
import React, { useState } from 'react';
import axios from 'axios';
import FileUpload from './FileUpload'; // Your existing component
import ComparisonView from './ComparisionView';

const DocumentQAEnhanced = () => {
    const [implementation, setImplementation] = useState('manual'); // 'manual' or 'langchain'
    const [showComparison, setShowComparison] = useState(false);

    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [documentProcessed, setDocumentProcessed] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [documentId, setDocumentId] = useState(null);

    const getApiUrl = () => {
        return implementation === 'manual'
            ? 'http://localhost:5000/api'
            : 'http://localhost:5001/api';
    };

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
            const processResponse = await axios.post(`${getApiUrl()}/process-document`, {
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
            const response = await axios.post(`${getApiUrl()}/ask-question`, {
                question,
                documentId
            });
            setAnswer(response.data.answer);
        } catch (error) {
            alert('Error asking question');
            console.error(error);
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-3xl font-bold">Document Q&A Assistant</h1>
                    <div className="flex items-center space-x-4">
                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="implementation"
                                value="manual"
                                checked={implementation === 'manual'}
                                onChange={(e) => setImplementation(e.target.value)}
                                className="mr-2"
                            />
                            Manual RAG
                        </label>
                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="implementation"
                                value="langchain"
                                checked={implementation === 'langchain'}
                                onChange={(e) => setImplementation(e.target.value)}
                                className="mr-2"
                            />
                            LangChain RAG
                        </label>
                        <button
                            onClick={() => setShowComparison(!showComparison)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                        >
                            {showComparison ? 'Hide' : 'Show'} Comparison
                        </button>
                    </div>
                </div>

                <div className={`p-3 rounded-lg mb-4 ${implementation === 'manual' ? 'bg-orange-100 border-orange-300' : 'bg-green-100 border-green-300'
                    } border`}>
                    <strong>Current Implementation:</strong> {
                        implementation === 'manual'
                            ? 'Manual RAG (Custom embeddings, chunking, similarity search)'
                            : 'LangChain RAG (Framework-based implementation)'
                    }
                </div>
                {/* Step 1: Use your existing file upload */}
                <div style={{ marginBottom: '20px' }}>
                    <h3>1. Upload your document:</h3>
                    <FileUpload implementation={implementation} onFileProcessed={handleFileProcessed} />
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

            {showComparison && (
                <ComparisonView
                    question={question}
                    documentId={documentId}
                />
            )}
        </div>
    );
};

export default DocumentQAEnhanced;