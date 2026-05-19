import { useState, useRef } from 'react';
import { User, Briefcase, MapPin, Calendar, Clock, FileText, Printer } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import './App.css';

const Logo = () => (
  <div className="logo-container">
    <img src="/palate%20logo.png" alt="Palate Networks Logo" style={{ maxHeight: '140px', objectFit: 'contain' }} />
  </div>
);

const formatDate = (dateString) => {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

function App() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [formData, setFormData] = useState({
    candidateName: '',
    address: '',
    emailId: '',
    offerDate: '',
    companyName: '',
    designation: '',
    startDate: '',
    workLocation: '',
    reportingManager: '',
    workingHours: '',
    stipend: '',
    leaveDays: '',
    hrName: '',
    hrDesignation: ''
  });

  const [formErrors, setFormErrors] = useState({});

  const validateFields = () => {
    const errors = {};
    const required = ['candidateName', 'emailId', 'offerDate', 'companyName', 'designation', 'startDate'];
    required.forEach((key) => {
      if (!formData[key] || (typeof formData[key] === 'string' && formData[key].trim() === '')) {
        const labelMap = {
          candidateName: 'Candidate Name',
          emailId: 'Email ID',
          offerDate: 'Offer Date',
          companyName: 'Company Name',
          designation: 'Designation',
          startDate: 'Start Date'
        };
        errors[key] = `${labelMap[key]} is required`;
      }
    });
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const componentRef = useRef();
  
  const handlePrint = async () => {
    // validate required fields first
    const errors = validateFields();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setIsDownloading(true);
    const element = componentRef.current;
    
    // Create a clone to prevent visual blinking on the screen
    const clone = element.cloneNode(true);
    clone.classList.add('pdf-export-mode');
    
    // Append clone to a hidden container in the body to retain styles
    const hiddenContainer = document.createElement('div');
    hiddenContainer.style.position = 'absolute';
    hiddenContainer.style.left = '-9999px';
    hiddenContainer.style.top = '0';
    hiddenContainer.appendChild(clone);
    document.body.appendChild(hiddenContainer);
    
    try {
      // Ensure we load html2pdf dynamically so we don't block the initial render
      const html2pdf = (await import('html2pdf.js')).default;
      
      const opt = {
        margin:       0,
        filename:     `Offer_Letter_${formData.candidateName.replace(/\s+/g, '_') || 'Candidate'}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: 'css', before: '.page-break' }
      };

      await html2pdf().set(opt).from(clone).save();
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      document.body.removeChild(hiddenContainer);
      setIsDownloading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Offer Letter Generator</h2>
        </div>

        <div className="form-container">
          {Object.keys(formErrors).length > 0 && (
            <div className="submit-error">Please fill required fields</div>
          )}
          <div className="form-row">
            <div className={"form-group" + (formErrors.candidateName ? ' has-error' : '')}>
              <label><User size={14} /> Candidate Name</label>
              <input type="text" name="candidateName" value={formData.candidateName} onChange={handleChange} />
              {formErrors.candidateName && <div className="error-text">{formErrors.candidateName}</div>}
            </div>
            <div className={"form-group" + (formErrors.emailId ? ' has-error' : '')}>
              <label><FileText size={14} /> Email ID</label>
              <input type="text" name="emailId" value={formData.emailId} onChange={handleChange} />
              {formErrors.emailId && <div className="error-text">{formErrors.emailId}</div>}
            </div>
          </div>

          <div className="form-group">
            <label><MapPin size={14} /> Address</label>
            <textarea name="address" value={formData.address} onChange={handleChange} rows={3} />
          </div>

          <div className="form-row work-report">
            <div className={"form-group" + (formErrors.offerDate ? ' has-error' : '')}>
              <label><Calendar size={14} /> Offer Date</label>
              <input type="date" name="offerDate" value={formData.offerDate} onChange={handleChange} />
              {formErrors.offerDate && <div className="error-text">{formErrors.offerDate}</div>}
            </div>
            <div className={"form-group" + (formErrors.startDate ? ' has-error' : '')}>
              <label><Calendar size={14} /> Start Date</label>
              <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} />
              {formErrors.startDate && <div className="error-text">{formErrors.startDate}</div>}
            </div>
          </div>

          <div className="form-row hours-stipend-leave">
            <div className={"form-group" + (formErrors.companyName ? ' has-error' : '')}>
              <label><Briefcase size={14} /> Company Name</label>
              <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} />
              {formErrors.companyName && <div className="error-text">{formErrors.companyName}</div>}
            </div>
            <div className={"form-group" + (formErrors.designation ? ' has-error' : '')}>
              <label><Briefcase size={14} /> Designation</label>
              <input type="text" name="designation" value={formData.designation} onChange={handleChange} />
              {formErrors.designation && <div className="error-text">{formErrors.designation}</div>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><MapPin size={14} /> Work Location</label>
              <input type="text" name="workLocation" value={formData.workLocation} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label><User size={14} /> Reporting Manager</label>
              <input type="text" name="reportingManager" value={formData.reportingManager} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><Clock size={14} /> Working Hours</label>
              <input type="text" name="workingHours" value={formData.workingHours} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label><FileText size={14} /> Stipend</label>
              <input type="text" name="stipend" value={formData.stipend} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label><Calendar size={14} /> Leave Days</label>
              <input type="text" name="leaveDays" value={formData.leaveDays} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><User size={14} /> HR Name</label>
              <input type="text" name="hrName" value={formData.hrName} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label><Briefcase size={14} /> HR Designation</label>
              <input type="text" name="hrDesignation" value={formData.hrDesignation} onChange={handleChange} />
            </div>
          </div>
        </div>
        <div className="sidebar-footer">
          <button className="print-btn" onClick={handlePrint} disabled={isDownloading}>
            <Printer size={18} />
            {isDownloading ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div className="preview-container">
        <div className="preview-scroll-area">
          <div className="document-paper" ref={componentRef}>
            <div className="document-page">
              <div className="document-header">
                <Logo />
              </div>

              <div className="document-divider"></div>

              <h2 className="document-title" style={{ marginTop: '0px', marginBottom: '15px', fontSize: '16pt' }}>INTERNSHIP OFFER LETTER</h2>

              <div className="document-meta" style={{ marginBottom: '15px' }}>
                <p><strong>Date: {formatDate(formData.offerDate)}</strong></p>
                <br />
                <p>To,</p>
                <p><strong>{formData.candidateName}</strong></p>
                <p>{formData.address.split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}</p>
                <p>{formData.emailId}</p>
                <br />
                <p><strong>Subject: Internship Offer Letter</strong></p>
              </div>

              <p className="greeting" style={{ marginBottom: '10px' }}>Dear <strong>{formData.candidateName}</strong>,</p>

              <p style={{ marginBottom: '10px' }}>
                We are pleased to offer you the position of Intern at <strong>{formData.companyName}</strong>. Your skills and academic background impressed us, and we are excited to have you join our team.
              </p>

              <p style={{ marginBottom: '10px' }}>Your internship details are as follows:</p>

              <ul style={{ listStyleType: 'none', paddingLeft: '20px', marginBottom: '15px', lineHeight: '1.6' }}>
                <li><strong>Designation:</strong> {formData.designation}</li>
                <li><strong>Internship Duration:</strong> 3-MONTHS (Start Date: {formatDate(formData.startDate)})</li>
                <li><strong>Work Location:</strong> {formData.workLocation}</li>
                <li><strong>Reporting Manager:</strong> {formData.reportingManager}</li>
                <li><strong>Working Hours:</strong> {formData.workingHours}</li>
                <li><strong>Stipend:</strong> {formData.stipend}</li>
              </ul>

              <p style={{ marginBottom: '10px' }}>
                During the internship period, you will be expected to actively participate in assigned projects, maintain professionalism, and follow company policies and procedures.
              </p>

              <p style={{ marginBottom: '10px' }}>
                Please sign and return a copy of this letter as confirmation of your acceptance.
              </p>

              <p style={{ marginBottom: '20px' }}>
                We look forward to working with you and wish you a successful learning experience with <strong>{formData.companyName}</strong>.
              </p>

              <div>
                <p>Sincerely,</p>
                <p><strong>{formData.hrName}</strong></p>
                <p>{formData.hrDesignation}</p>
                <p><strong>{formData.companyName}</strong></p>
              </div>

              <div className="document-footer-spacer"></div>

              <div className="document-footer">
                <div className="footer-line"></div>
                <div className="footer-content">
                  <div className="footer-address">
                    <MapPin size={12} style={{ marginRight: '4px' }} />
                    4 Floor, Cokarma working Space, Inorbit Mall Rd, HITEC City, Hyderabad, Telangana 500081
                  </div>
                  <div className="footer-email">
                    <FileText size={12} style={{ marginRight: '4px' }} />
                    contact@palatenetworks.in
                  </div>
                </div>
              </div>
            </div>

            {/* PAGE 2 */}
            <div className="page-break"></div>

            <div className="document-page">
              <div className="document-header">
                <Logo />
              </div>
              <div className="document-divider"></div>

              <h2 className="document-title" style={{ marginTop: '0px', marginBottom: '20px', fontSize: '16pt' }}>IMPORTANT CLAUSES</h2>

              <div style={{ fontSize: '11.5pt', lineHeight: '1.6', textAlign: 'justify' }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong>1. Confidentiality Clause:</strong>
                  The intern shall maintain strict confidentiality regarding all company information, data, documents, client details, and business processes during and after the internship period.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>2. Code of Conduct Clause:</strong>
                  The intern is expected to follow company policies, maintain professional behavior, and adhere to workplace ethics throughout the internship.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>3. Internship Duration Clause:</strong>
                  The internship will commence on {formatDate(formData.startDate)} and automatically conclude after 3 months, unless extended or terminated earlier by either party.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>4. Stipend Clause:</strong>
                  The company may provide a stipend of {formData.stipend}. Payment terms and eligibility will be subject to company policies and attendance requirements.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>5. Attendance & Working Hours Clause:</strong>
                  The intern must adhere to assigned working hours and maintain regular attendance. Any leave must be approved by the reporting manager.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>6. Intellectual Property Clause:</strong>
                  Any work, project, design, report, or idea developed during the internship shall remain the property of {formData.companyName}.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>7. Termination Clause:</strong>
                  The company reserves the right to terminate the internship at any time due to misconduct, policy violations, poor performance, or business requirements.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>8. No Employment Guarantee Clause:</strong>
                  Completion of the internship does not guarantee permanent employment with {formData.companyName}.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>9. Certificate Clause:</strong>
                  An internship completion certificate may be provided upon successful completion of the internship and submission of assigned work.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>10. Leave Policy Clause:</strong>
                  The intern is entitled to {formData.leaveDays} days of leave during the internship period, subject to approval.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>11. Data Protection Clause:</strong>
                  The intern shall not copy, share, misuse, or distribute company data in any form without prior written permission.
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>12. Non-Disclosure Clause:</strong>
                  The intern agrees not to disclose any confidential information to third parties during or after the internship.
                </p>
              </div>



              <div className="document-footer-spacer" style={{ flexGrow: 1 }}></div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '30px', paddingRight: '20px' }}>
                <div style={{ textAlign: 'center', width: '200px' }}>
                  <div style={{ borderBottom: '1px solid #000', height: '40px', marginBottom: '8px' }}></div>
                  <p style={{ margin: 0 }}><strong>Candidate Signature</strong></p>
                </div>
              </div>

              <div className="document-footer">
                <div className="footer-line"></div>
                <div className="footer-content">
                  <div className="footer-address">
                    <MapPin size={12} style={{ marginRight: '4px' }} />
                    4 Floor, Cokarma working Space, Inorbit Mall Rd, HITEC City, Hyderabad, Telangana 500081
                  </div>
                  <div className="footer-email">
                    <FileText size={12} style={{ marginRight: '4px' }} />
                    contact@palatenetworks.in
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
