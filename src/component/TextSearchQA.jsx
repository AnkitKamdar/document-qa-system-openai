// frontend/src/components/DocumentQA.jsx
import React, { useState } from 'react';
import axios from 'axios';

const TextSearchQA = () => {
  const [document, setDocument] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [processing, setProcessing] = useState(false);
  const [documentId] = useState('doc-' + Date.now());

  const processDocument = async () => {
    setProcessing(true);
    try {
      await axios.post('http://localhost:5000/api/process-document', {
        text: document,
        documentId: documentId
      });
      alert('Document processed! You can now ask questions.');
    } catch (error) {
      alert('Error processing document');
    } finally {
      setProcessing(false);
    }
  };

  const askQuestion = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/ask-question', {
        question: question,
        documentId: documentId
      });
      setAnswer(response.data.answer);
    } catch (error) {
      alert('Error asking question');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Document Q&A System</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>1. Paste your document:</h3>
        <textarea
          value={document}
          onChange={(e) => setDocument(e.target.value)}
          rows={10}
          cols={80}
          placeholder="Paste your document text here..."
        />
        <br />
        <button onClick={processDocument} disabled={!document || processing}>
          {processing ? 'Processing...' : 'Process Document'}
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>2. Ask a question:</h3>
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

      {answer && (
        <div style={{ backgroundColor: '#f0f0f0', padding: '15px', borderRadius: '5px' }}>
          <h3>Answer:</h3>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
};

export default TextSearchQA;