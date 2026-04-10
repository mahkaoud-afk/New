const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const MAX_NUMBER = 500;

let central = {
  nextAvailable: 1,
  totalServedCount: 0,
  employeeCurrent: Array(7).fill(null),
  employeeLastFinished: Array(7).fill(null),
};

io.on("connection", (socket) => {
  console.log("جهاز متصل");

  // إرسال الحالة الحالية عند الاتصال
  socket.emit("state", central);

  socket.on("requestCustomer", (empId) => {

    let hasCurrent = central.employeeCurrent[empId] !== null;

    if (hasCurrent) {
      let finished = central.employeeCurrent[empId];
      central.employeeLastFinished[empId] = finished;
      central.employeeCurrent[empId] = null;
      central.totalServedCount++;
    }

    if (central.nextAvailable <= MAX_NUMBER) {
      central.employeeCurrent[empId] = central.nextAvailable;
      central.nextAvailable++;
    }

    // إرسال التحديث لجميع الأجهزة
    io.emit("state", central);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});