//server.js
const express = require("express");

const app = express();

const PORT = 3002;

let agents = [
  {
    code: "A001", // รหัส Agent
    name: "Thanamintr", // เติมคิดเอง
    status: "Available", // เติมคิดเอง
    loginTime: new Date(),
  },
  {
    code: "A002", // รหัส Agent
    name: "Tem", // เติมคิดเอง
    status: "wrapUp", // เติมคิดเอง
    loginTime: new Date(),
  },
  {
    code: "A003", // รหัส Agent
    name: "Nice", // เติมคิดเอง
    status: "Active", // เติมคิดเอง
    loginTime: new Date(),
  },
  {
    code: "A004", // รหัส Agent
    name: "Model", // เติมคิดเอง
    status: "Not Ready", // เติมคิดเอง
    loginTime: new Date(),
  },
  {
    code: "A005", // รหัส Agent
    name: "Jta", // เติมคิดเอง
    status: "Offline", // เติมคิดเอง
    loginTime: new Date(),
  },
];

//อธิบาย: Middleware นี้ทำหน้าที่แปลง JSON ที่ส่งมาใน request body ให้เป็น JavaScript object
app.use(express.json());

const cors = require("cors");
app.use(cors());

//URL: http://localhost:3002/api/agents/A001/status
app.patch("/api/agents/:code/status", (req, res) => {
  // Step 1: ดึง agent code จาก URL
  const agentCode = req.params.code; // เติม

  // Step 2: ดึง status ใหม่จาก body
  const newStatus = req.body.status; // เติม

  console.log("Agent Code:", agentCode);
  console.log("New Status:", newStatus);
  //console.log(`[${new Date().toISOString()}] Agent ${agentCode}: ${oldStatus} → ${newStatus}`);

  // Step 3: หา agent ในระบบ
  const agent = agents.find((a) => a.code === agentCode);

  console.log("found agent:", agent);

  // Step 4: ตรวจสอบว่าเจอ agent ไหม?
  if (!agent) {
    return res.status(404).json({
      success: false,
      error: "Agent not found",
    });
  }

  // Step 5: ตรวจสอบว่า status ที่ส่งมาถูกต้องไหม?
  const validStatuses = [
    "Available",
    "Active",
    "Wrap Up",
    "Not Ready",
    "Offline",
  ];
  if (!validStatuses.includes(newStatus)) {
    return res.status(400).json({
      success: false,
      error: "Invalid status",
      validStatuses: validStatuses,
    });
  }

  // Step 6: บันทึกสถานะเดิมไว้ (เพื่อ log)
  const oldStatus = agent.status;

  // Step 7: เปลี่ยน status
  agent.status = newStatus;
  agent.lastStatusChange = new Date();

  console.log("current agent :", agent);

  // Step 8: ส่ง response กลับ
  res.json({
    success: true,
    message: `Agent ${agentCode} status changed from ${oldStatus} to ${newStatus}`,
    data: agent,
  });
});

//loginnnnnnnnnnnn//
app.post("/api/agents/:code/login", (req, res) => {
  const agentCode = req.params.code;
  const { name } = req.body || {};

  if (!name || typeof name !== "string") {
    return res.status(400).json({ success: false, error: "Name is required" });
  }

  let agent = agents.find((a) => a.code === agentCode);

  if (!agent) {
    // สร้างใหม่
    agent = {
      code: agentCode,
      name,
      status: "Available",
      ext: null,
      team: null,
      skill: [],
      callsHandled: 0,
      loginTime: new Date().toISOString(),
    };
    agents.push(agent);
  } else {
    // อัปเดตที่มีอยู่
    agent.name = name;
    agent.status = "Available";
    agent.loginTime = new Date().toISOString();
  }

  return res.status(201).json({
    success: true,
    data: agent,
    timestamp: new Date().toISOString(),
  });
});

//Logouttttttttttttttttt//
app.post("/api/agents/:code/logout", (req, res) => {
  const agentCode = req.params.code;
  const agent = agents.find((a) => a.code === agentCode);

  if (!agent) {
    return res.status(404).json({
      success: false,
      error: "Agent not found",
    });
  }

  agent.status = "Offline";
  agent.loginTime = null;

  return res.json({
    success: true,
    message: `Agent ${agentCode} logged out`,
    data: agent,
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/agents", (req, res) => {
  res.json({
    success: true, // เติม true/false
    data: agents, // เติม agents หรือไม่?
    count: agents.length, // เติมจำนวน agents
    timestamp: new Date().toISOString(), // เติมเวลาปัจจุบัน
  });
});

app.get("/api/agents/count", (req, res) => {
  res.json({
    success: true, // เติม true/false
    count: agents.length, // เติมจำนวน agents
    timestamp: new Date().toISOString(), // เติมเวลาปัจจุบัน
  });
});

app.get("/", (req, res) => {
  res.send(`Hello Agent Wallboard!`);
});

app.get("/hello", (req, res) => {
  res.send(`Hello สวัสดี!`);
});

app.get("/health", (req, res) => {
  res.send({
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/dashboard/stats", (req, res) => {
  // นับจำนวนรวม
  const totalAgents = agents.length;

  // นับแต่ละสถานะ
  const available = agents.filter((a) => a.status === "Available").length;
  const active = agents.filter((a) => a.status === "Active").length;
  const wrapUp = agents.filter((a) => a.status === "wrapUp").length;
  const notReady = agents.filter((a) => a.status === "Not Ready").length;
  const offline = agents.filter((a) => a.status === "Offline").length;

  // คำนวณเปอร์เซ็นต์ (ป้องกันหารศูนย์)
  const pct = (count) =>
    totalAgents > 0 ? Math.round((count / totalAgents) * 100) : 0;

  res.json({
    success: true,
    data: {
      total: totalAgents,
      statusBreakdown: {
        available: { count: available, percent: pct(available) },
        active: { count: active, percent: pct(active) },
        wrapUp: { count: wrapUp, percent: pct(wrapUp) },
        notReady: { count: notReady, percent: pct(notReady) },
        offline: { count: offline, percent: pct(offline) },
      },
      timestamp: new Date().toISOString(),
    },
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
