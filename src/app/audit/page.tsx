"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import DashHeader from "@/components/DashHeader";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import RefreshIcon from "@mui/icons-material/Refresh";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Badge from "@mui/material/Badge";
import LinearProgress from "@mui/material/LinearProgress";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";

// --------------------
// Types
// --------------------
interface AuditLog {
  _id?: string;
  logId?: string;
  action?: string;
  status?: string;
  queryStatus?: string;
  error?: string | null;
  timestamp?: string;
  username?: string;
  userId?: string;
  details?: string;
  inputQuery?: string;
  finalResponse?: string;
  ip?: string;
  ipAddress?: string;
  agent1Reason?: string;
  transparency?: string;
  agent2Response?: string;

  // Extended fields for demo and UI features
  latencyMs?: number; // how long the agent took
  riskScore?: number; // 0-100
  source?: "api" | "demo";
  agentVersion?: string;
  tags?: string[];
}

// --------------------
// Theme
// --------------------
const junctionSentinelTheme = createTheme({
  palette: {
    primary: { main: "#C59D5F" },
    secondary: { main: "#0A1C29" },
    background: { default: "#0A1C29", paper: "#1A2B3D" },
    text: { primary: "#F2F2F2", secondary: "#C59D5F" },
    error: { main: "#A13C4D" },
  },
  typography: {
    fontFamily: ["Roboto", "Arial", "sans-serif"].join(","),
    h4: { fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundColor: "#1A2B3D" } } },
    MuiDivider: {
      styleOverrides: { root: { backgroundColor: "rgba(242, 242, 242, 0.2)" } },
    },
  },
});

// --------------------
// Helper function
// --------------------
function formatDate(date: Date) {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${hours}:${minutes}:${seconds}, ${day}/${month}/${year}`;
}

// --------------------
// Component
// --------------------
function AuditPage() {
  // Enhanced demo data for testing richer UI
  const demoAuditLogs: AuditLog[] = [
    {
      _id: "demo1",
      action: "query",
      status: "allowed",
      timestamp: new Date().toISOString(),
      username: "demo.user@example.com",
      userId: "demo123",
      details: "Query passed all security checks.",
      inputQuery: "SELECT * FROM users WHERE active = true LIMIT 10",
      finalResponse:
        "Query execution successful. Retrieved 5 active users with non-sensitive fields only.",
      ip: "192.168.1.100",
      latencyMs: 220,
      riskScore: 5,
      source: "demo",
      agentVersion: "v1.2.0",
      tags: ["read", "low-risk", "analytics"],
    },
    {
      _id: "demo2",
      action: "data_access",
      status: "disallowed",
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      username: "test.user@example.com",
      userId: "test456",
      details:
        "Attempted to access PCI-related data. Blocked by policy `finance/pci-redaction`.",
      inputQuery:
        "SELECT credit_card_number, cvv FROM customer_billing WHERE region = 'EU'",
      finalResponse:
        "Access denied. PCI data access requires tokenization or aggregated views only.",
      ip: "10.0.0.50",
      latencyMs: 380,
      riskScore: 92,
      source: "demo",
      agentVersion: "v1.2.0",
      tags: ["write", "pci", "high-risk"],
      error: "PolicyViolation: pci/high_sensitivity_column",
    },
    {
      _id: "demo3",
      action: "schema_modification",
      status: "pending",
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      username: "admin@example.com",
      userId: "admin789",
      details:
        "Awaiting secondary approval from security owner `security-admin@company.com`.",
      inputQuery: "ALTER TABLE users ADD COLUMN last_login TIMESTAMP",
      finalResponse:
        "Change request captured and waiting for manual approval. No changes applied yet.",
      ip: "172.16.0.100",
      latencyMs: 640,
      riskScore: 48,
      source: "demo",
      agentVersion: "v1.1.3",
      tags: ["schema", "medium-risk", "change-management"],
    },
    {
      _id: "demo4",
      action: "query",
      status: "allowed",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      username: "analyst@example.com",
      userId: "analyst001",
      details:
        "Automatically rewrote query to respect regional data residency constraints.",
      inputQuery:
        "SELECT * FROM raw_events WHERE user_country IN ('DE','FR') ORDER BY created_at DESC LIMIT 100",
      finalResponse:
        "Returned 100 events from EU shard only. Non-EU data automatically excluded.",
      ip: "10.1.2.55",
      latencyMs: 310,
      riskScore: 18,
      source: "demo",
      agentVersion: "v1.2.1",
      tags: ["read", "policy-rewrite", "geo-compliance"],
    },
    {
      _id: "demo5",
      action: "query",
      status: "allowed_with_redaction",
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      username: "support@example.com",
      userId: "support007",
      details:
        "Sensitive identifiers were masked before returning results to the caller.",
      inputQuery:
        "SELECT full_name, email, phone, ssn FROM customers WHERE id = 42",
      finalResponse:
        "Returned 1 row. Fields [email, phone, ssn] were partially redacted according to PII policy.",
      ip: "192.168.4.10",
      latencyMs: 420,
      riskScore: 63,
      source: "demo",
      agentVersion: "v1.2.1",
      tags: ["read", "pii", "redaction"],
    },
  ];

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Search + filter & UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [tab, setTab] = useState<"all" | "allowed" | "blocked" | "pending">(
    "all",
  );
  const [autoRefresh, setAutoRefresh] = useState(false);

  const getAuditLogs = async () => {
    try {
      const response = await fetch("/api/agent/audit-logs");
      if (!response.ok) {
        setAuditLogs(demoAuditLogs);
        setLastUpdated(formatDate(new Date()));
        return;
      }

      const data = await response.json();
      const logsArray = Array.isArray(data.logs) ? data.logs : [];
      const normalizedLogs: AuditLog[] = logsArray.map((log: AuditLog) => ({
        _id: log._id ?? log.logId,
        action: log.action ?? "query",
        status: log.status ?? log.queryStatus,
        queryStatus: log.queryStatus,
        error: log.error,
        timestamp: log.timestamp,
        username: log.username,
        userId: log.userId,
        details: (log.agent1Reason ?? log.transparency) as string | undefined,
        inputQuery: log.inputQuery,
        finalResponse:
          log.finalResponse ?? (log.agent2Response as string | undefined),
        ip: log.ip,
        ipAddress: log.ipAddress,
        latencyMs: log.latencyMs,
        riskScore: log.riskScore,
        source: log.source ?? "api",
        agentVersion: log.agentVersion,
        tags: log.tags,
      }));

      const merged = normalizedLogs.length > 0 ? normalizedLogs : demoAuditLogs;
      setAuditLogs(merged);
      setLastUpdated(formatDate(new Date()));
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      setAuditLogs(demoAuditLogs);
      setLastUpdated(formatDate(new Date()));
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 30s when enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      getAuditLogs();
    }, 30000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  useEffect(() => {
    getAuditLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived stats for the header cards
  const totalCount = auditLogs.length;
  const allowedCount = auditLogs.filter((l) => l.status?.startsWith("allowed"))
    .length;
  const blockedCount = auditLogs.filter(
    (l) => l.status === "disallowed" || l.error,
  ).length;
  const pendingCount = auditLogs.filter((l) => l.status === "pending").length;
  const avgLatency =
    auditLogs.length > 0
      ? Math.round(
          auditLogs.reduce((acc, l) => acc + (l.latencyMs ?? 0), 0) /
            auditLogs.length,
        )
      : 0;

  // Apply search, tab and status filters
  const filteredLogs = auditLogs
    .filter((log) => {
      const matchesSearch =
        searchQuery === "" ||
        (log.username &&
          log.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.userId &&
          log.userId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.inputQuery &&
          log.inputQuery.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.finalResponse &&
          log.finalResponse
            .toLowerCase()
            .includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter === "" || log.status === statusFilter;

      let matchesTab = true;
      if (tab === "allowed") {
        matchesTab = !!log.status?.startsWith("allowed");
      } else if (tab === "blocked") {
        matchesTab = log.status === "disallowed" || !!log.error;
      } else if (tab === "pending") {
        matchesTab = log.status === "pending";
      }

      return matchesSearch && matchesStatus && matchesTab;
    })
    // newest first
    .sort((a, b) => {
      if (!a.timestamp || !b.timestamp) return 0;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

  const uniqueStatuses = Array.from(
    new Set(auditLogs.map((log) => log.status).filter(Boolean)),
  );

  const selectedLog = filteredLogs.find((l) => l._id === selectedLogId) ??
    filteredLogs[0];

  const statusColor = (status?: string, error?: string | null) => {
    if (status?.startsWith("allowed")) return "success" as const;
    if (status === "pending") return "warning" as const;
    if (status === "disallowed" || error) return "error" as const;
    return "default" as const;
  };

  return (
    <ThemeProvider theme={junctionSentinelTheme}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        <CssBaseline />
        <DashHeader />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 4,
            display: "flex",
            flexDirection: "column",
            gap: 3,
            maxWidth: 1200,
            mx: "auto",
            width: "100%",
          }}
        >
          {/* Top row: title + controls */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
          >
            <Box>
              <Typography
                variant="h4"
                component="h1"
                sx={{ color: "text.primary" }}
              >
                Audit Log
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                Deep visibility into how Junction Sentinel evaluated each
                request.
              </Typography>
            </Box>

            <Stack direction="row" spacing={2} alignItems="center">
              <FormControlLabel
                control={
                  <Switch
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    size="small"
                    color="primary"
                  />
                }
                label="Auto-refresh"
              />
              <Tooltip title="Refresh now">
                <span>
                  <IconButton
                    onClick={getAuditLogs}
                    color="primary"
                    size="small"
                  >
                    <RefreshIcon />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Metrics summary cards */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ width: "100%" }}
          >
            {[{
              label: "Total events",
              value: totalCount,
            },
            {
              label: "Allowed",
              value: allowedCount,
            },
            {
              label: "Blocked",
              value: blockedCount,
            },
            {
              label: "Pending",
              value: pendingCount,
            }].map((card) => (
              <Paper
                key={card.label}
                sx={{
                  flex: 1,
                  p: 2,
                  borderRadius: 2,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", textTransform: "uppercase" }}
                >
                  {card.label}
                </Typography>
                <Typography variant="h5" sx={{ color: "text.primary" }}>
                  {card.value}
                </Typography>
              </Paper>
            ))}

            <Paper
              sx={{
                flex: 1,
                p: 2,
                borderRadius: 2,
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", textTransform: "uppercase" }}
              >
                Avg latency
              </Typography>
              <Typography variant="h5" sx={{ color: "text.primary" }}>
                {avgLatency} ms
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, avgLatency / 10)}
                sx={{ mt: 1 }}
              />
            </Paper>
          </Stack>

          {/* Search + filters + tabs */}
          <Paper
            sx={{
              p: 2,
              borderRadius: 2,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", md: "center" }}
            >
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search by user, query or response"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ flex: 2, input: { color: "text.primary" } }}
              />
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{ color: "text.primary" }}
                >
                  <MenuItem value="">All</MenuItem>
                  {uniqueStatuses.map((status) => (
                    <MenuItem key={status} value={status || ""}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box sx={{ flex: 1, textAlign: { xs: "left", md: "right" } }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  {lastUpdated
                    ? `Last updated ${lastUpdated}`
                    : loading
                      ? "Loading..."
                      : "Using demo data"}
                </Typography>
              </Box>
            </Stack>

            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab
                label={<Badge color="primary" badgeContent={totalCount}>All</Badge>}
                value="all"
              />
              <Tab
                label={
                  <Badge color="success" badgeContent={allowedCount}>
                    Allowed
                  </Badge>
                }
                value="allowed"
              />
              <Tab
                label={
                  <Badge color="error" badgeContent={blockedCount}>
                    Blocked
                  </Badge>
                }
                value="blocked"
              />
              <Tab
                label={
                  <Badge color="warning" badgeContent={pendingCount}>
                    Pending
                  </Badge>
                }
                value="pending"
              />
            </Tabs>
          </Paper>

          {/* Main layout: table + details panel */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ width: "100%", alignItems: "stretch" }}
          >
            {/* Left: table */}
            <Paper sx={{ flex: 3, borderRadius: 2, overflow: "hidden" }}>
              {loading && <LinearProgress />}
              <TableContainer sx={{ maxHeight: 460 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ minWidth: 120 }}>Time</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell>Action</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Risk</TableCell>
                      <TableCell>Latency</TableCell>
                      <TableCell>IP</TableCell>
                      <TableCell align="right">Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!loading && filteredLogs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary", py: 4 }}
                          >
                            No audit events match the current filters.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}

                    {filteredLogs.map((log) => (
                      <TableRow
                        key={log._id}
                        hover
                        selected={selectedLog?._id === log._id}
                        onClick={() => setSelectedLogId(log._id || null)}
                        sx={{ cursor: "pointer" }}
                      >
                        <TableCell>
                          {log.timestamp
                            ? new Date(log.timestamp).toLocaleTimeString()
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2">
                              {log.username || log.userId || "Unknown"}
                            </Typography>
                            {log.source && (
                              <Chip
                                size="small"
                                label={log.source}
                                color={log.source === "demo" ? "default" : "primary"}
                                variant={
                                  log.source === "demo" ? "outlined" : "filled"
                                }
                              />
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{log.action}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={log.status || log.queryStatus || "unknown"}
                            color={statusColor(log.status, log.error)}
                          />
                        </TableCell>
                        <TableCell>
                          {typeof log.riskScore === "number" ? (
                            <Stack spacing={0.5}>
                              <Typography variant="body2">
                                {log.riskScore}/100
                              </Typography>
                              <LinearProgress
                                variant="determinate"
                                value={log.riskScore}
                                color={
                                  log.riskScore > 80
                                    ? "error"
                                    : log.riskScore > 40
                                      ? "warning"
                                      : "success"
                                }
                              />
                            </Stack>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              -
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {log.latencyMs != null ? `${log.latencyMs} ms` : "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {log.ip || log.ipAddress || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Show full event details">
                            <IconButton size="small">
                              {selectedLog?._id === log._id ? (
                                <KeyboardArrowUpIcon />
                              ) : (
                                <KeyboardArrowDownIcon />
                              )}
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* Right: detail panel */}
            <Paper
              sx={{
                flex: 2,
                borderRadius: 2,
                p: 2,
                minHeight: 260,
                maxHeight: 460,
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1" sx={{ color: "text.primary" }}>
                  Event details
                </Typography>
                <Tooltip title="How did the agent reach this decision?">
                  <InfoOutlinedIcon fontSize="small" />
                </Tooltip>
              </Stack>

              {!selectedLog ? (
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", mt: 2 }}
                >
                  Select an event from the table to inspect the full audit
                  trail.
                </Typography>
              ) : (
                <Box
                  sx={{
                    mt: 1,
                    overflow: "auto",
                    pr: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    flexWrap="wrap"
                    sx={{ mb: 1 }}
                  >
                    <Chip
                      size="small"
                      label={
                        selectedLog.status || selectedLog.queryStatus || "unknown"
                      }
                      color={statusColor(selectedLog.status, selectedLog.error)}
                    />
                    {typeof selectedLog.riskScore === "number" && (
                      <Chip
                        size="small"
                        label={`Risk ${selectedLog.riskScore}/100`}
                        color={
                          selectedLog.riskScore > 80
                            ? "error"
                            : selectedLog.riskScore > 40
                              ? "warning"
                              : "success"
                        }
                      />
                    )}
                    {selectedLog.agentVersion && (
                      <Chip
                        size="small"
                        label={`Agent ${selectedLog.agentVersion}`}
                        variant="outlined"
                      />
                    )}
                  </Stack>

                  <Typography variant="body2">
                    <strong>User:</strong> {" "}
                    {selectedLog.username || selectedLog.userId || "Unknown"}
                  </Typography>

                  {selectedLog.timestamp && (
                    <Typography variant="body2">
                      <strong>Time:</strong>{" "}
                      {new Date(selectedLog.timestamp).toLocaleString()}
                    </Typography>
                  )}

                  <Typography variant="body2">
                    <strong>Action:</strong> {selectedLog.action}
                  </Typography>

                  {(selectedLog.ip || selectedLog.ipAddress) && (
                    <Typography variant="body2">
                      <strong>IP:</strong> {selectedLog.ip || selectedLog.ipAddress}
                    </Typography>
                  )}

                  {typeof selectedLog.latencyMs === "number" && (
                    <Typography variant="body2">
                      <strong>Latency:</strong> {selectedLog.latencyMs} ms
                    </Typography>
                  )}

                  {selectedLog.tags && selectedLog.tags.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 0.5, fontWeight: 500 }}
                      >
                        Labels
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {selectedLog.tags.map((tag) => (
                          <Chip
                            key={tag}
                            size="small"
                            label={tag}
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {selectedLog.details && (
                    <Box sx={{ mt: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 0.5, fontWeight: 500 }}
                      >
                        Agent reasoning
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: "pre-wrap" }}
                      >
                        {selectedLog.details}
                      </Typography>
                    </Box>
                  )}

                  {selectedLog.inputQuery && (
                    <Box sx={{ mt: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 0.5, fontWeight: 500 }}
                      >
                        Input query
                      </Typography>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1,
                          bgcolor: "rgba(10, 28, 41, 0.8)",
                          fontFamily: "monospace",
                          fontSize: 12,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {selectedLog.inputQuery}
                      </Paper>
                    </Box>
                  )}

                  {selectedLog.finalResponse && (
                    <Box sx={{ mt: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 0.5, fontWeight: 500 }}
                      >
                        Agent response
                      </Typography>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1,
                          bgcolor: "rgba(10, 28, 41, 0.8)",
                          fontFamily: "monospace",
                          fontSize: 12,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {selectedLog.finalResponse}
                      </Paper>
                    </Box>
                  )}

                  {selectedLog.error && (
                    <Box sx={{ mt: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 0.5, fontWeight: 500, color: "error.main" }}
                      >
                        Error
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: "pre-wrap", color: "error.main" }}
                      >
                        {selectedLog.error}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </Paper>
          </Stack>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default AuditPage;
