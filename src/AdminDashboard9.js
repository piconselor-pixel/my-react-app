import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Modal,
  Button,
  Card,
  Row,
  Col,
  Spinner,
  Table,
  Form,
  Container,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

// ---- Material Design Styles ----
const STATUS_COLORS = {
  pending: "#FFC107",
  under_review: "#009688",
  approved: "#4CAF50",
  rejected: "#F44336",
  disbursed: "#2196F3",
  default: "#9E9E9E",
};
const STATUS_ICONS = {
  pending: "hourglass_empty",
  under_review: "search",
  approved: "check_circle",
  rejected: "cancel",
  disbursed: "payments",
  default: "help_outline",
};

const StatusChip = ({ status = {}, showId }) => {
  const color =
    STATUS_COLORS[status.name?.toLowerCase()] || STATUS_COLORS.default;
  const icon =
    STATUS_ICONS[status.name?.toLowerCase()] || STATUS_ICONS.default;
  return (
    <span
      className="material-chip"
      style={{
        background: color,
        color: "#fff",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontWeight: 600,
        fontSize: "0.97em",
        padding: "4px 12px",
        borderRadius: "2em",
        boxShadow: "0 2px 3px rgba(0,0,0,0.15)",
        userSelect: "none",
        cursor: "default",
        position: "relative",
        textTransform: "capitalize",
        transition: "box-shadow 0.25s, background 0.22s"
      }}
      tabIndex={0}
    >
      <span className="material-icons" style={{ fontSize: "1.15em", opacity: 0.85 }}>
        {icon}
      </span>
      <span>
        {status.name?.replace("_", " ") || "Unknown"}
        {showId ? ` (${status.id})` : ""}
      </span>
    </span>
  );
};

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("photos");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    today: 0,
    thisMonth: 0,
    byStatus: [],
  });
  const [statuses, setStatuses] = useState([]);
  const [loanTypes, setLoanTypes] = useState([]);
  const [statusUpdateNote, setStatusUpdateNote] = useState("");
  const [showStatusUpdateModal, setShowStatusUpdateModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const navigate = useNavigate();

  // ---- Inject Material icons + chip/style/animation CSS once ----
  useEffect(() => {
    if (!document.getElementById("material-chip-styles")) {
      const s = document.createElement("style");
      s.id = "material-chip-styles";
      s.innerHTML = `
      @import url("https://fonts.googleapis.com/icon?family=Material+Icons");
      .material-chip:active::after {
        content: "";
        position: absolute;
        left: 50%; top: 50%;
        width: 5px; height: 5px;
        background: rgba(255,255,255,0.18);
        border-radius: 100%;
        pointer-events: none;
        transform: translate(-50%, -50%) scale(1,1);
        opacity: 1; animation: ripple 0.5s linear;
      }
      @keyframes ripple {
        0% { opacity: 0.66; transform: translate(-50%, -50%) scale(1,1);}
        100% { opacity: 0; transform: translate(-50%, -50%) scale(14,14);}
      }
      .material-card-animated {
        transition: box-shadow 0.26s cubic-bezier(.4,0,.2,1), transform 0.26s cubic-bezier(.4,0,.2,1);
        box-shadow: 0 2px 12px 0 rgba(38,89,120,0.08);
      }
      .material-card-animated:hover, .material-card-animated:focus-within {
        box-shadow: 0 8px 30px -8px #2196F350, 0 2px 12px 0 rgba(38,89,120,0.12);
        transform: translateY(-4px) scale(1.035);
        z-index: 2;
      }
      .fade-in-row {
        opacity: 0; animation: fadeinrow 0.8s forwards;
      }
      @keyframes fadeinrow {
        to { opacity: 1; }
      }
      .pdf-frame {
        border: 0; box-shadow: 0 6px 28px -10px #3d7ee429;
        min-height: 410px; border-radius: 10px; overflow: hidden;
        background: #fafbfc;
        transition: box-shadow .23s cubic-bezier(.4,0,.2,1)
      }
      .pdf-frame:hover { box-shadow: 0 18px 40px -12px #2196f344; }
      `;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    const fetchData = async () => {
      try {
        setLoading(true);
        const [
          appsResponse,
          statsResponse,
          statusesResponse,
          typesResponse
        ] = await Promise.all([
          axios.get("https://seedsleadapi.onrender.com/api/loanApplications_view", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("https://seedsleadapi.onrender.com/api/applications/stats", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("https://seedsleadapi.onrender.com/api/statuses", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("https://seedsleadapi.onrender.com/api/loan-types", {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setApplications(appsResponse.data);
        setStats(statsResponse.data);
        setStatuses(statusesResponse.data);
        setLoanTypes(typesResponse.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
        } else {
          setError(err.message);
          console.error("API Error:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  const getLoanTypeName = (typeId) => {
    const type = loanTypes.find((t) => t.id === typeId);
    return type ? type.name : "N/A";
  };

  // Memoized filtered applications
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.CustomerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.MobileNo?.includes(searchTerm) ||
      app.Application_ID?.toString().includes(searchTerm);

    const matchesStatus =
      filterStatus === "all" || app.StatusID?.toString() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  const handleStatusUpdate = async (appId, newStatusId, note = "") => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `https://seedsleadapi.onrender.com/api/applications/${appId}/status`,
        { statusID: newStatusId, note },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setApplications((apps) =>
        apps.map((app) =>
          app.Application_ID === appId
            ? { ...app, StatusID: newStatusId }
            : app
        )
      );
      // Refresh stats
      const statsResponse = await axios.get(
        "https://seedsleadapi.onrender.com/api/applications/stats",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(statsResponse.data);
      setShowStatusUpdateModal(false);
      setStatusUpdateNote("");
    } catch (err) {
      console.error("Status update failed:", err);
      alert(
        "Failed to update status: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  const openStatusUpdateModal = (app, statusId) => {
    setSelectedApp(app);
    setSelectedStatus(statusId);
    setShowStatusUpdateModal(true);
  };

  const handleViewDetails = (app) => {
    setSelectedApp(app);
    setShowModal(true);
    setActiveTab("photos");
  };

  // Always show the actual status from backend by matching StatusID (never default)
  const getStatusBadge = (statusId) => {
    const status = statuses.find((s) => s.id === statusId);
    if (!status)
      return (
        <StatusChip
          status={{ id: statusId, name: "unknown" }}
          showId={true}
        />
      );
    return <StatusChip status={status} showId={true} />;
  };

  // Modal document section: show PDF if it is a PDF, image otherwise
  const renderDocumentSection = () => {
    if (!selectedApp) return null;
    const hasPhotos = selectedApp.Photos_Path !== null;
    const hasPropertyPhotos = selectedApp.propertyPhotos_Path !== null;
    const hasPropertyDocs = selectedApp.propertyDocs_Path !== null;
    // Detect pdf extension
    const isPDF = hasPropertyDocs
      ? selectedApp.propertyDocs_Path.toLowerCase().endsWith(".pdf")
      : false;

    return (
      <div className="document-viewer">
        <ul className="nav nav-tabs">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "photos" ? "active" : ""}`}
              onClick={() => setActiveTab("photos")}
            >
              <i className="material-icons me-1">person</i> Customer Photos
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "propertyPhotos" ? "active" : ""}`}
              onClick={() => setActiveTab("propertyPhotos")}
            >
              <i className="material-icons me-1">home</i> Property Photos
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "propertyDocs" ? "active" : ""}`}
              onClick={() => setActiveTab("propertyDocs")}
            >
              <i className="material-icons me-1">description</i> Property Docs
            </button>
          </li>
        </ul>
        <div className="tab-content p-3 border border-top-0 rounded-bottom">
          {activeTab === "photos" && (
            <div>
              {hasPhotos ? (
                <div>
                  <img
                    src={`https://seedsleadapi.onrender.com${selectedApp.Photos_Path}`}
                    alt="Customer"
                    className="img-fluid rounded"
                    style={{ maxHeight: "400px" }}
                  />
                  <div className="mt-2 text-muted">
                    Uploaded:{" "}
                    {new Date(selectedApp.Photos_UploadedAt).toLocaleString()}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="material-icons text-muted" style={{ fontSize: "3rem" }}>
                    image
                  </i>
                  <p>No photos uploaded</p>
                </div>
              )}
            </div>
          )}
          {activeTab === "propertyPhotos" && (
            <div>
              {hasPropertyPhotos ? (
                <div>
                  <img
                    src={`https://seedsleadapi.onrender.com${selectedApp.propertyPhotos_Path}`}
                    alt="Property"
                    className="img-fluid rounded"
                    style={{ maxHeight: "400px" }}
                  />
                  <div className="mt-2 text-muted">
                    Uploaded:{" "}
                    {new Date(
                      selectedApp.propertyPhotos_UploadedAt
                    ).toLocaleString()}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="material-icons text-muted" style={{ fontSize: "3rem" }}>
                    image
                  </i>
                  <p>No property photos uploaded</p>
                </div>
              )}
            </div>
          )}
          {activeTab === "propertyDocs" && (
            <div>
              {hasPropertyDocs ? (
                <div>
                  {isPDF ? (
                    <iframe
                      src={`https://seedsleadapi.onrender.com${selectedApp.propertyDocs_Path}`}
                      title="Property PDF"
                      className="pdf-frame w-100"
                      allowFullScreen
                    />
                  ) : (
                    <img
                      src={`https://seedsleadapi.onrender.com${selectedApp.propertyDocs_Path}`}
                      alt="Property Doc"
                      className="img-fluid rounded"
                      style={{ maxHeight: "400px" }}
                    />
                  )}
                  <div className="mt-2">
                    <a
                      href={`https://seedsleadapi.onrender.com${selectedApp.propertyDocs_Path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-primary"
                    >
                      Open in New Tab
                    </a>
                    <span className="text-muted ms-3">
                      Uploaded:{" "}
                      {new Date(
                        selectedApp.propertyDocs_UploadedAt
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="material-icons text-muted" style={{ fontSize: "3rem" }}>
                    description
                  </i>
                  <p>No property documents uploaded</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading)
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );

  if (error)
    return (
      <div className="alert alert-danger m-3">
        <h5>Error Loading Data</h5>
        <p>{error}</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <span className="material-icons me-2 d-inline" style={{ verticalAlign: "-5px" }}>
            dashboard
          </span>
          Loan Applications Dashboard
        </h2>
        <Button variant="outline-danger" onClick={handleLogout}>
          <span className="material-icons me-1" style={{ fontSize: 20 }}>
            logout
          </span>
          Logout
        </Button>
      </div>

      {/* ---- Status Summary Cards ---- */}
      <Row className="mb-4">
        {[...(stats.byStatus || [])].map((status, idx) => {
          // Find actual status object by name for icon/color/id
          const fullStatus = statuses.find((s) => s.name === status.StatusName) || {
            name: status.StatusName,
            id: null,
          };
          return (
            <Col md={3} className="mb-3" key={idx}>
              <Card className="h-100 shadow-sm material-card-animated">
                <Card.Body className="text-center">
                  <StatusChip
                    status={fullStatus}
                    showId={true}
                  />
                  <Card.Title className="mt-2">{status.StatusName.replace("_", " ")}</Card.Title>
                  <h3 style={{ fontWeight: 700 }}>{status.count}</h3>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
        <Col md={3} className="mb-3">
          <Card className="h-100 shadow-sm material-card-animated">
            <Card.Body className="text-center">
              <StatusChip status={{ name: "approval rate", id: "" }} />
              <Card.Title className="mt-2">Approval Rate</Card.Title>
              <h3 style={{ fontWeight: 700 }}>
                {stats.total > 0
                  ? Math.round(
                      ((stats.byStatus || []).find((s) => s.StatusName === "approved")?.count || 0) /
                        stats.total *
                        100
                    )
                  : 0}
                %
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ---- Filters ---- */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Search Applications</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by name, mobile, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  {statuses.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.name.replace("_", " ")}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ---- Applications Table ---- */}
      <Card>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table striped bordered hover className="mb-0">
              <thead className="table-dark">
                <tr>
                  <th>App ID</th>
                  <th>Customer</th>
                  <th>Loan Amount</th>
                  <th>Loan Type</th>
                  <th>Business</th>
                  <th>Branch</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.length > 0 ? (
                  filteredApplications.map((app, rowIdx) => (
                    <tr key={app.Application_ID} className="fade-in-row" style={{ animationDelay: (rowIdx * 60) + "ms" }}>
                      <td>APP-{app.Application_ID.toString().padStart(3, "0")}</td>
                      <td>
                        <strong>{app.CustomerName}</strong>
                        <div className="text-muted small">{app.MobileNo}</div>
                      </td>
                      <td>₹{app.AppliedLoanAmount?.toLocaleString() || "0"}</td>
                      <td>{getLoanTypeName(app.LoanTypeID)}</td>
                      <td>
                        {app.BusinessActivity}
                        <div className="text-muted small">{app.BusinessCategory}</div>
                      </td>
                      <td>
                        {app.AssignBranch}
                        <div className="text-muted small">Referred by: {app.ReferBranch}</div>
                      </td>
                      <td>{getStatusBadge(app.StatusID)}</td>
                      <td>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleViewDetails(app)}
                          className="me-2 mb-1"
                        >
                          <span className="material-icons" style={{ fontSize: 16, verticalAlign: "middle", marginRight: 3 }}>
                            visibility
                          </span>
                          View
                        </Button>
                        {statuses.map((status) => (
                          <Button
                            key={status.id}
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => openStatusUpdateModal(app, status.id)}
                            className="me-2 mb-1"
                            disabled={app.StatusID === status.id}
                          >
                            <span className="material-icons" style={{ fontSize: 16, verticalAlign: "middle", marginRight: 3 }}>
                              {STATUS_ICONS[status.name?.toLowerCase()] || STATUS_ICONS.default}
                            </span>
                            {status.name.replace("_", " ")}
                          </Button>
                        ))}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <i className="material-icons text-muted" style={{ fontSize: "2rem" }}>
                        error_outline
                      </i>
                      <p>No applications found matching your criteria</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* ---- View Details Modal ---- */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered>
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>
            <span className="material-icons me-2">description</span>
            Application Details: {selectedApp?.CustomerName} (APP-{selectedApp?.Application_ID?.toString().padStart(3, "0")})
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedApp && (
            <div className="row">
              <div className="col-md-5">
                <h5>
                  <span className="material-icons me-2">person</span>
                  Customer Information
                </h5>
                <ul className="list-group list-group-flush mb-3">
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Type:</strong></span>
                    <span>{selectedApp.CustomerType}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Mobile:</strong></span>
                    <span>{selectedApp.MobileNo}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Address:</strong></span>
                    <span className="text-end">{selectedApp.BusinessAddress}</span>
                  </li>
                </ul>
                <h5>
                  <span className="material-icons me-2">attach_money</span>
                  Loan Details
                </h5>
                <ul className="list-group list-group-flush mb-3">
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Amount:</strong></span>
                    <span>₹{selectedApp.AppliedLoanAmount?.toLocaleString() || "0"}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Type:</strong></span>
                    <span>{getLoanTypeName(selectedApp.LoanTypeID)}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Activity:</strong></span>
                    <span>{selectedApp.BusinessActivity}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Category:</strong></span>
                    <span>{selectedApp.BusinessCategory}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span><strong>Status:</strong></span>
                    <span>{getStatusBadge(selectedApp.StatusID)}</span>
                  </li>
                </ul>
                {selectedApp.StatusHistory?.length > 0 && (
                  <div className="mt-4">
                    <h5>
                      <span className="material-icons me-2">history</span>
                      Status History
                    </h5>
                    <div className="timeline">
                      {selectedApp.StatusHistory.sort(
                        (a, b) => new Date(b.Date) - new Date(a.Date)
                      ).map((history, idx) => (
                        <div key={idx} className="timeline-item mb-3">
                          <div className="d-flex justify-content-between">
                            <div>
                              <strong>
                                {statuses.find((s) => s.id === history.StatusID)?.name.replace("_", " ") || "Unknown"}
                              </strong>
                              <div className="text-muted small">
                                {new Date(history.Date).toLocaleString()}
                              </div>
                            </div>
                            <div className="text-end">
                              <small className="text-muted">
                                by {history.ChangedBy}
                              </small>
                            </div>
                          </div>
                          {history.Note && (
                            <div className="mt-1 p-2 bg-light rounded">
                              <small>{history.Note}</small>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="col-md-7">
                <h5>
                  <span className="material-icons me-2">folder_open</span>
                  Documents
                </h5>
                {renderDocumentSection()}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            <span className="material-icons me-1">close</span> Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Status Update Modal */}
      <Modal
        show={showStatusUpdateModal}
        onHide={() => setShowStatusUpdateModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Update Application Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>New Status</Form.Label>
            <Form.Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(parseInt(e.target.value))}
            >
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.name.replace("_", " ")}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Status Note</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Enter any notes about this status change..."
              value={statusUpdateNote}
              onChange={(e) => setStatusUpdateNote(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowStatusUpdateModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              handleStatusUpdate(
                selectedApp.Application_ID,
                selectedStatus,
                statusUpdateNote
              )
            }
          >
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>
      {/* Material icons CDN for chips */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/icon?family=Material+Icons"
      />
    </Container>
  );
};

export default AdminDashboard;
