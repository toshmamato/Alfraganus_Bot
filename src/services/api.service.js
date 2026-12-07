const axios = require("axios");
const { API_URL } = require("../config/env");

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" }
});

async function getCourses() {
  const { data } = await api.get("/api/courses");
  return data;
}

async function getTeachers() {
  const { data } = await api.get("/api/teachers");
  return data;
}

async function createApplication(application) {
  const { data } = await api.post("/api/applications", application);
  return data;
}

module.exports = { getCourses, getTeachers, createApplication };
