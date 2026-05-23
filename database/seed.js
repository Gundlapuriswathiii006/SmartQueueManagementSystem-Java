// Run with: mongosh < database/seed.js
use smartqueue;

db.queue_entries.drop();
db.service_counters.drop();

db.queue_entries.createIndex({ token: 1 }, { unique: true });
db.queue_entries.createIndex({ status: 1, position: 1 });

db.service_counters.insertMany([
  { name: "Counter A", serviceType: "Emergency",    active: true,  operatorName: "Dr. Alice Johnson", totalServedToday: 0 },
  { name: "Counter B", serviceType: "Normal Visit", active: true,  operatorName: "Dr. Bob Smith",     totalServedToday: 0 },
  { name: "Counter C", serviceType: "Billing",      active: true,  operatorName: "Carol White",       totalServedToday: 0 },
  { name: "Counter D", serviceType: "Premium",      active: true,  operatorName: "David Brown",       totalServedToday: 0 },
]);

const now = new Date();
db.queue_entries.insertMany([
  { name:"Maria Garcia",  phone:"+91-9876543210", serviceType:"Emergency",    position:1, status:"WAITING", priority:"URGENT", token:"Q-ABCD01", joinedAt:new Date(now-15*60000), estimatedWaitMinutes:0,  noShowCount:0, reEntryPlacement:false },
  { name:"James Wilson",  phone:"+91-9876543211", serviceType:"Normal Visit", position:2, status:"WAITING", priority:"HIGH",   token:"Q-EFGH02", joinedAt:new Date(now-12*60000), estimatedWaitMinutes:5,  noShowCount:0, reEntryPlacement:false },
  { name:"Linda Chen",    phone:"+91-9876543212", serviceType:"Premium",      position:3, status:"WAITING", priority:"NORMAL", token:"Q-IJKL03", joinedAt:new Date(now-10*60000), estimatedWaitMinutes:10, noShowCount:0, reEntryPlacement:false },
  { name:"Robert Davis",  phone:"+91-9876543213", serviceType:"Billing",      position:4, status:"WAITING", priority:"NORMAL", token:"Q-MNOP04", joinedAt:new Date(now- 8*60000), estimatedWaitMinutes:15, noShowCount:0, reEntryPlacement:false },
  { name:"Patricia Lee",  phone:"+91-9876543214", serviceType:"Normal Visit", position:5, status:"WAITING", priority:"NORMAL", token:"Q-QRST05", joinedAt:new Date(now- 5*60000), estimatedWaitMinutes:20, noShowCount:0, reEntryPlacement:false },
]);

print("✅ SmartQueue database seeded!");
print("   Sample tokens: Q-ABCD01, Q-EFGH02, Q-IJKL03, Q-MNOP04, Q-QRST05");
