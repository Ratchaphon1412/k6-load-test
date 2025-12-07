import http from 'k6/http';
import { check, sleep } from 'k6';

// 1. การกำหนด Load (VUs & Duration)
export const options = {
  // Stages: Scenario จำลองการเพิ่ม/ลดโหลด (5 Virtual Users (VUs) เป็นเวลา 50 วินาที)
  stages: [
    // { duration: '30s', target: 10 },   // 30s: 5 VUs (ฐาน)
    // { duration: '30s', target: 15 },  // 30s: เพิ่มเป็น 10 VUs
    // { duration: '30s', target: 30 },  // 30s: เพิ่มเป็น 15 VUs (คาดว่า RAM จะเริ่มเต็ม)
    // { duration: '10s', target: 0 },   // 10s: ลด VUs
    { duration: '30s', target: 30 },  // 30s: 30 VUs (ฐาน)
    { duration: '30s', target: 35 },  // 30s: เพิ่มเป็น 35 VUs (RAM ควรเต็มและเกิด OOMKilled)
    { duration: '10s', target: 0 },
    // { duration: '1m', target: 10000 },  // 30s: 30 VUs (ฐาน)
    // { duration: '5m', target: 100000 },  // 30s: เพิ่มเป็น 35 VUs (RAM ควรเต็มและเกิด OOMKilled)
    // { duration: '1m', target: 0 },


  ],
  
  // Thresholds: กำหนดเกณฑ์ความสำเร็จ (Load Test จะ "Fail" หากไม่ผ่านเงื่อนไขนี้)
  thresholds: {
    // 95% ของ Request ทั้งหมดต้องใช้เวลาน้อยกว่า 300ms (0.3 วินาที)
    http_req_duration: ['p(95)<300'],
    // อัตราการเกิด Error ต้องน้อยกว่า 1%
    'http_req_failed': ['rate<0.01'], 
  },
};

// 2. Main Test Function (จำลองการใช้งาน)
export default function () {
  // *** สำคัญ: เปลี่ยน URL นี้เป็นเว็บไซต์เป้าหมายของคุณ ***
  const TARGET_URL = __ENV.TARGET_URL || 'https://example.com/'; 

  // ส่ง GET Request ไปยังหน้าแรก
  const res = http.get(TARGET_URL);
  
  // ตรวจสอบว่า Status Code เป็น 200 (OK)
  check(res, {
    'Status is 200': (r) => r.status === 200,
  });

  // พัก 1 วินาที (จำลอง 'think time' ของผู้ใช้)
  sleep(1); 
}