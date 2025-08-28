import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const assignBranchOptions = [ /* ...as before... */ "B101-ALIGARH_SBL", "B4-MATHURA", "B9-AGRA", "B109-HAPUR_SBL", "B131-GAJRAULA_SBL", "B17-MEERUT", "B32-BULANDSHAHR", "B3-BEHROR", "B38-KISHANGARH RENWAL", "B46-MOTIHARI" ];
const referBranchOptions = [ /* ...as before... */ "B99-KHAIR", "B100-SIKANDRA RAO", "B102-TOWNSHIP_MATHURA", "B103-VRINDAVAN", "B104-GOVARDHAN", "B105-RAMBAGH_AGRA", "B106-ROHTA_AGRA", "B128-GULAOTHI", "B108-AMROHA", "B135-CHANDPUR", "B107-GARH MUKTESHWAR", "B61-KHATAULI", "B65-ROHTA ROAD - MEERUT", "B60-MODINAGAR", "B24-DHAMPUR", "B149-Shivali", "B148-Kakore", "B155-KOTPUTLI", "B156-KHAIRTHAL", "B144-KHATU", "B137-DHAKA", "B140-CHAKIA" ];
const businessCategoryOptions = ["TRADING", "MANUFACTURING", "PRODUCTION", "DAIRY_LOAN", "SERVICE", "SERVICE_LAP", "LAP_CUSTOMER"];

const LoanApplicationForm = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    branchInfo: { referBranch: '', assignBranch: '' },
    loanOfficers: { referLoanOfficerName: '', referLoanOfficerID: '', assignLoanOfficerName: 'Prem Yadav', assignLoanOfficerID: '10038' },
    customer: { type: 'New', id: '', name: '', mobile: '', address: '' },
    loanDetails: { amount: '', businessActivity: '', category: '', loanTypeId: 2 }
  });

  const [files, setFiles] = useState({
    photos: [],
    propertyPhotos: [],
    propertyDocs: []
  });

  const [submissionStatus, setSubmissionStatus] = useState({
    loading: false,
    success: false,
    error: null,
    referenceId: null
  });

  const [stepErrors, setStepErrors] = useState({});

  // ----------- VALIDATION ----------- //
  const validateStep = () => {
    let errors = {};
    if (step === 1) {
      if (!formData.branchInfo.referBranch) errors.referBranch = 'Refer branch is required';
      if (!formData.branchInfo.assignBranch) errors.assignBranch = 'Assign branch is required';
    }
    if (step === 2) {
      if (!formData.loanOfficers.referLoanOfficerName) errors.referLoanOfficerName = 'Required';
      if (!formData.loanOfficers.referLoanOfficerID) errors.referLoanOfficerID = 'Required';
     // if (!formData.loanOfficers.assignLoanOfficerName) errors.assignLoanOfficerName = 'Required';
      //if (!formData.loanOfficers.assignLoanOfficerID) errors.assignLoanOfficerID = 'Required';
    }
    if (step === 3) {
      if (!formData.customer.name) errors.customerName = 'Required';
      if (!formData.customer.mobile) errors.customerMobile = 'Required';
    }
    if (step === 4) {
      if (!formData.loanDetails.amount) errors.loanAmount = 'Required';
      if (!formData.loanDetails.businessActivity) errors.businessActivity = 'Required';
      if (!formData.loanDetails.category) errors.businessCategory = 'Required';
    }
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStepErrors({});
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    setFiles(prev => ({
      ...prev,
      [name]: Array.from(selectedFiles)
    }));
  };

  const nextStep = () => {
    const errors = validateStep();
    setStepErrors(errors);
    if (Object.keys(errors).length === 0) setStep(step + 1);
  };
  const prevStep = () => { setStepErrors({}); setStep(step - 1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStepErrors({});
    // Final step validation
    const errors = validateStep();
    setStepErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmissionStatus({ loading: true, success: false, error: null, referenceId: null });

    const formDataToSend = new FormData();
    formDataToSend.append('application', JSON.stringify(formData));
    Object.entries(files).forEach(([field, fileList]) => {
      fileList.forEach(file => {
        formDataToSend.append(field, file);
      });
    });

    try {
      const response = await axios.post(
        'https://seedsleadapi.onrender.com/api/loanApplications',
        formDataToSend,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      navigate('/thank-you', {
        state: {
          referenceId: response.data.referenceId,
          formData: formData,
          files: files
        }
      });
    } catch (error) {
      setSubmissionStatus({
        loading: false,
        success: false,
        error: error.response?.data?.error?.message || error.message,
        referenceId: null
      });
    }
  };

  // -------- FIELD RENDERING (with error messages displayed) -------- //
  const styles = {
    // ... as previously set (unchanged) ...
    container: { minHeight: '100vh', backgroundColor: '#f3f7f9', padding: '48px 16px', fontFamily: 'Arial, sans-serif' },
    formWrapper: { maxWidth: '800px', margin: '0 auto' },
    header: { textAlign: 'center', marginBottom: '32px' },
    title: { fontSize: '28px', fontWeight: 'bold', color: '#2d3748', marginBottom: '8px' },
    subtitle: { fontSize: '16px', color: '#4a5568' },
    progressContainer: { display: 'flex', justifyContent: 'space-between', marginBottom: '32px', position: 'relative' },
    progressLine: { position: 'absolute', top: '20px', left: '0', right: '0', height: '2px', backgroundColor: '#e2e8f0', zIndex: '1' },
    progressStep: { display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: '2' },
    progressNumber: { width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginBottom: '8px' },
    progressLabel: { fontSize: '12px', color: '#718096' },
    card: { backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', padding: '24px', marginBottom: '24px' },
    cardTitle: { fontSize: '20px', fontWeight: '600', color: '#3182ce', marginBottom: '24px' },
    summarySection: { marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' },
    summaryHeading: { fontSize: '18px', fontWeight: '500', color: '#2d3748', marginBottom: '16px' },
    addressText: { whiteSpace: 'pre-line', marginTop: '8px' },
    fileSummary: { display: 'flex', flexDirection: 'column', gap: '8px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' },
    formGroup: { marginBottom: '16px' },
    label: { display: 'block', fontSize: '14px', fontWeight: '500', color: '#4a5568', marginBottom: '8px' },
    input: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' },
    textarea: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', minHeight: '100px', outline: 'none', transition: 'border-color 0.2s' },
    select: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', backgroundColor: 'white', outline: 'none', transition: 'border-color 0.2s' },
    fileInput: { width: '100%', padding: '8px 0', fontSize: '14px' },
    buttonGroup: { display: 'flex', justifyContent: 'space-between', marginTop: '24px' },
    button: { padding: '10px 20px', borderRadius: '6px', fontWeight: '500', cursor: 'pointer', transition: 'background-color 0.2s' },
    backButton: { backgroundColor: '#e2e8f0', color: '#4a5568' },
    nextButton: { backgroundColor: '#3182ce', color: 'white' },
    submitButton: { backgroundColor: '#38a169', color: 'white' },
    alert: { padding: '16px', borderRadius: '6px', marginBottom: '24px', display: 'flex', alignItems: 'center' },
    errorAlert: { backgroundColor: '#fff5f5', borderLeft: '4px solid #e53e3e' },
    successAlert: { backgroundColor: '#f0fff4', borderLeft: '4px solid #38a169' }
  };

  // -------- UI for Each Step, errors included -------- //
  const renderBranchInfo = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Branch Information</h2>
      <div style={styles.grid}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Refer Branch *</label>
          <select
            name="branchInfo.referBranch"
            value={formData.branchInfo.referBranch}
            onChange={handleChange}
            required
            style={styles.select}
          >
            <option value="" disabled>Select Refer Branch</option>
            {referBranchOptions.map(branch => (
              <option key={branch} value={branch}>{branch}</option>
            ))}
          </select>
          {stepErrors.referBranch && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.referBranch}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Assign Branch *</label>
          <select
            name="branchInfo.assignBranch"
            value={formData.branchInfo.assignBranch}
            onChange={handleChange}
            required
            style={styles.select}
          >
            <option value="" disabled>Select Assign Branch</option>
            {assignBranchOptions.map(branch => (
              <option key={branch} value={branch}>{branch}</option>
            ))}
          </select>
          {stepErrors.assignBranch && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.assignBranch}</span>}
        </div>
      </div>
      <div style={styles.buttonGroup}>
        <div></div>
        <button type="button" onClick={nextStep} style={{ ...styles.button, ...styles.nextButton }}>
          Next
        </button>
      </div>
    </div>
  );

  const renderLoanOfficers = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Loan Officer Information</h2>
      <div style={styles.grid}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Refer Loan Officer Name *</label>
          <input
            type="text"
            name="loanOfficers.referLoanOfficerName"
            value={formData.loanOfficers.referLoanOfficerName}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.referLoanOfficerName && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.referLoanOfficerName}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Refer Loan Officer ID *</label>
          <input
            type="text"
            name="loanOfficers.referLoanOfficerID"
            value={formData.loanOfficers.referLoanOfficerID}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.referLoanOfficerID && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.referLoanOfficerID}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Assign Loan Officer Name *</label>
          <input
            type="text"
            name="loanOfficers.assignLoanOfficerName"
            value={formData.loanOfficers.assignLoanOfficerName}
            onChange={handleChange}
            required
            readOnly
            disabled
            style={styles.input}
          />
          {stepErrors.assignLoanOfficerName && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.assignLoanOfficerName}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Assign Loan Officer ID *</label>
          <input
            type="text"
            name="loanOfficers.assignLoanOfficerID"
            value={formData.loanOfficers.assignLoanOfficerID}
            onChange={handleChange}
            required
            readOnly
            disabled
            style={styles.input}
          />
          {stepErrors.assignLoanOfficerID && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.assignLoanOfficerID}</span>}
        </div>
      </div>
      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={{ ...styles.button, ...styles.backButton }}>
          Back
        </button>
        <button type="button" onClick={nextStep} style={{ ...styles.button, ...styles.nextButton }}>
          Next
        </button>
      </div>
    </div>
  );

  const renderCustomerInfo = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Customer Information</h2>
      <div style={styles.grid}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Customer Type *</label>
          <select
            name="customer.type"
            value={formData.customer.type}
            onChange={handleChange}
            style={styles.select}
          >
            <option value="New">New</option>
            <option value="Repeat">Repeat</option>
          </select>
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Customer ID (optional)</label>
          <input
            type="text"
            name="customer.id"
            value={formData.customer.id}
            onChange={handleChange}
            style={styles.input}
          />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Customer Name *</label>
          <input
            type="text"
            name="customer.name"
            value={formData.customer.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.customerName && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.customerName}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Mobile No *</label>
          <input
            type="text"
            name="customer.mobile"
            value={formData.customer.mobile}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.customerMobile && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.customerMobile}</span>}
        </div>
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label}>Business Address</label>
        <textarea
          name="customer.address"
          value={formData.customer.address}
          onChange={handleChange}
          style={styles.textarea}
        />
      </div>
      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={{ ...styles.button, ...styles.backButton }}>
          Back
        </button>
        <button type="button" onClick={nextStep} style={{ ...styles.button, ...styles.nextButton }}>
          Next
        </button>
      </div>
    </div>
  );

  const renderLoanDetails = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Loan Details</h2>
      <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Loan Type *</label>
          <input
            type="number"
            name="loanDetails.loanTypeId"
            value={formData.loanDetails.loanTypeId}
            readOnly
            disabled
            style={{ ...styles.input, backgroundColor: '#e2e8f0', cursor: 'not-allowed' }}
          /> SBL
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Loan Amount *</label>
          <input
            type="number"
            name="loanDetails.amount"
            value={formData.loanDetails.amount}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.loanAmount && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.loanAmount}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Business Activity *</label>
          <input
            type="text"
            name="loanDetails.businessActivity"
            value={formData.loanDetails.businessActivity}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {stepErrors.businessActivity && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.businessActivity}</span>}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Business Category *</label>
          <select
            name="loanDetails.category"
            value={formData.loanDetails.category}
            onChange={handleChange}
            required
            style={styles.select}
          >
            <option value="" disabled>Select Business Category</option>
            {businessCategoryOptions.map(category => (
              <option key={category} value={category}>{category.replace('_', ' ')}</option>
            ))}
          </select>
          {stepErrors.businessCategory && <span style={{ color: 'red', fontSize: '13px' }}>{stepErrors.businessCategory}</span>}
        </div>
      </div>
      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={{ ...styles.button, ...styles.backButton }}>
          Back
        </button>
        <button type="button" onClick={nextStep} style={{ ...styles.button, ...styles.nextButton }}>
          Next
        </button>
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Document Uploads</h2>
      <div style={styles.formGroup}>
        <label style={styles.label}>Photos (multiple allowed)</label>
        <input
          type="file"
          name="photos"
          onChange={handleFileChange}
          multiple
          accept="image/*"
          style={styles.fileInput}
        />
        {files.photos.length > 0 && (
          <p style={{ fontSize: '12px', color: '#718096', marginTop: '4px' }}>{files.photos.length} file(s) selected</p>
        )}
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label}>Property Photos (multiple allowed)</label>
        <input
          type="file"
          name="propertyPhotos"
          onChange={handleFileChange}
          multiple
          accept="image/*"
          style={styles.fileInput}
        />
        {files.propertyPhotos.length > 0 && (
          <p style={{ fontSize: '12px', color: '#718096', marginTop: '4px' }}>{files.propertyPhotos.length} file(s) selected</p>
        )}
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label}>Property Documents (multiple allowed)</label>
        <input
          type="file"
          name="propertyDocs"
          onChange={handleFileChange}
          multiple
          style={styles.fileInput}
        />
        {files.propertyDocs.length > 0 && (
          <p style={{ fontSize: '12px', color: '#718096', marginTop: '4px' }}>{files.propertyDocs.length} file(s) selected</p>
        )}
      </div>
      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={{ ...styles.button, ...styles.backButton }}>
          Back
        </button>
        <button type="button" onClick={nextStep} style={{ ...styles.button, ...styles.nextButton }}>
          Next
        </button>
      </div>
    </div>
  );

  const renderSummary = () => (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Application Summary</h2>
      <div style={styles.summarySection}>
        <h3 style={styles.summaryHeading}>Branch Information</h3>
        <div style={styles.grid}>
          <div>
            <p><strong>Refer Branch:</strong> {formData.branchInfo.referBranch}</p>
            <p><strong>Assign Branch:</strong> {formData.branchInfo.assignBranch}</p>
          </div>
        </div>
      </div>
      <div style={styles.summarySection}>
        <h3 style={styles.summaryHeading}>Loan Officer Information</h3>
        <div style={styles.grid}>
          <div>
            <p><strong>Refer Officer Name:</strong> {formData.loanOfficers.referLoanOfficerName}</p>
            <p><strong>Refer Officer ID:</strong> {formData.loanOfficers.referLoanOfficerID}</p>
          </div>
          <div>
            <p><strong>Assign Officer Name:</strong> {formData.loanOfficers.assignLoanOfficerName}</p>
            <p><strong>Assign Officer ID:</strong> {formData.loanOfficers.assignLoanOfficerID}</p>
          </div>
        </div>
      </div>
      <div style={styles.summarySection}>
        <h3 style={styles.summaryHeading}>Customer Information</h3>
        <div style={styles.grid}>
          <div>
            <p><strong>Customer Type:</strong> {formData.customer.type}</p>
            <p><strong>Customer ID:</strong> {formData.customer.id || 'N/A'}</p>
            <p><strong>Customer Name:</strong> {formData.customer.name}</p>
            <p><strong>Mobile No:</strong> {formData.customer.mobile}</p>
          </div>
          <div>
            <p><strong>Business Address:</strong></p>
            <p style={styles.addressText}>{formData.customer.address}</p>
          </div>
        </div>
      </div>
      <div style={styles.summarySection}>
        <h3 style={styles.summaryHeading}>Loan Details</h3>
        <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div>
            <p><strong>Loan Amount:</strong> {formData.loanDetails.amount}</p>
          </div>
          <div>
            <p><strong>Business Activity:</strong> {formData.loanDetails.businessActivity}</p>
          </div>
          <div>
            <p><strong>Business Category:</strong> {formData.loanDetails.category}</p>
          </div>
        </div>
      </div>
      <div style={styles.summarySection}>
        <h3 style={styles.summaryHeading}>Documents</h3>
        <div style={styles.fileSummary}>
          <p><strong>Photos:</strong> {files.photos.length} file(s)</p>
          <p><strong>Property Photos:</strong> {files.propertyPhotos.length} file(s)</p>
          <p><strong>Property Docs:</strong> {files.propertyDocs.length} file(s)</p>
        </div>
      </div>
      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={{ ...styles.button, ...styles.backButton }}>Back</button>
        <button type="submit" onClick={handleSubmit} style={{ ...styles.button, ...styles.submitButton }} disabled={submissionStatus.loading}>
          {submissionStatus.loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1: return renderBranchInfo();
      case 2: return renderLoanOfficers();
      case 3: return renderCustomerInfo();
      case 4: return renderLoanDetails();
      case 5: return renderDocuments();
      case 6: return renderSummary();
      default: return null;
    }
  };

  const getStepStatus = (stepNumber) => {
    if (step === stepNumber) return 'current';
    if (step > stepNumber) return 'completed';
    return 'pending';
  };

  return (
    <div style={styles.container}>
      <div style={styles.formWrapper}>
        <div style={styles.header}>
          <h1 style={styles.title}>Lead Application</h1>
          <p style={styles.subtitle}>Complete the form step by step</p>
        </div>
        {/* Progress Steps as before */}
        <div style={styles.progressContainer}>
          <div style={styles.progressLine}></div>
          {[1, 2, 3, 4, 5, 6].map((stepNumber) => (
            <div key={stepNumber} style={styles.progressStep}>
              <div
                style={{
                  ...styles.progressNumber,
                  backgroundColor:
                    getStepStatus(stepNumber) === 'current'
                      ? '#3182ce'
                      : getStepStatus(stepNumber) === 'completed'
                      ? '#38a169'
                      : '#e2e8f0',
                  color:
                    getStepStatus(stepNumber) === 'current' ||
                    getStepStatus(stepNumber) === 'completed'
                      ? 'white'
                      : '#4a5568'
                }}
              >
                {stepNumber}
              </div>
              <div style={styles.progressLabel}>
                {stepNumber === 1 && 'Branch'}
                {stepNumber === 2 && 'Officers'}
                {stepNumber === 3 && 'Customer'}
                {stepNumber === 4 && 'Loan'}
                {stepNumber === 5 && 'Documents'}
                {stepNumber === 6 && 'Review'}
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit}>
          {renderStep()}
          {submissionStatus.error && (
            <div style={{
              padding: '16px',
              borderRadius: '6px',
              backgroundColor: '#fff5f5',
              borderLeft: '4px solid #e53e3e',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center'
            }}>
              <div style={{ marginRight: '12px', fontSize: '20px' }}>❌</div>
              <div>
                <div style={{ fontWeight: '600', marginBottom: '4px' }}>Error</div>
                <div>{submissionStatus.error}</div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default LoanApplicationForm;
