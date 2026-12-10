
require("dotenv").config();

const mongoose = require("mongoose");

const User = require("./models/User");
const Ticket = require("./models/Ticket");
const TicketLog = require("./models/TicketLog");
const Counter = require("./models/Counter");


// ====================================
// CREATE USER IF NOT EXISTS
// ====================================

async function createUser(userData) {

  let user = await User.findOne({
    email: userData.email
  });

  if (user) {

    console.log("User already exists:", user.email);

    return user;

  }

  user = await User.create(userData);

  console.log("User created:", user.email);

  return user;

}


// ====================================
// CREATE TICKET IF NOT EXISTS
// ====================================

async function createTicket(ticketData) {

  let ticket = await Ticket.findOne({
    code: ticketData.code
  });

  if (ticket) {

    console.log("Ticket already exists:", ticket.code);

    return ticket;

  }

  ticket = await Ticket.create(ticketData);

  console.log("Ticket created:", ticket.code);

  return ticket;

}


// ====================================
// CREATE TICKET LOG IF NOT EXISTS
// ====================================

async function createTicketLog(logData) {

  const existingLog = await TicketLog.findOne({
    ticket: logData.ticket,
    changed_by: logData.changed_by,
    old_status: logData.old_status,
    new_status: logData.new_status,
    changed_at: logData.changed_at
  });

  if (existingLog) {
    return existingLog;
  }

  return await TicketLog.create(logData);

}


// ====================================
// MAIN SEED FUNCTION
// ====================================

async function seedData() {

  try {

    // 1. Connect MongoDB

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");


    // ====================================
    // 2. CREATE ADMIN
    // ====================================

    const admin = await createUser({

      name: "System Admin",

      email: "admin@helpdesk.com",

      password: "Admin@12345",

      role: "admin"

    });


    // ====================================
    // 3. CREATE AGENT
    // ====================================

    const agent = await createUser({

      name: "Support Agent",

      email: "agent@helpdesk.com",

      password: "Agent@12345",

      role: "agent"

    });


    // ====================================
    // 4. CREATE NORMAL USERS
    // ====================================

    const user1 = await createUser({

      name: "Rahim Ahmed",

      email: "rahim@gmail.com",

      password: "User@12345",

      role: "user"

    });


    const user2 = await createUser({

      name: "Karim Hasan",

      email: "karim@gmail.com",

      password: "User@12345",

      role: "user"

    });


    const user3 = await createUser({

      name: "Sakib Khan",

      email: "sakib@gmail.com",

      password: "User@12345",

      role: "user"

    });


    // ====================================
    // 5. CREATE SAMPLE TICKETS
    // ====================================

    const ticket1 = await createTicket({

      code: "TCK-0001",

      title: "Unable to Login",

      description: "I cannot login to my account.",

      category: "Account",

      priority: "High",

      status: "Open",

      created_by: user1._id,

      assigned_to: agent._id,

      created_at: new Date("2026-12-09T10:00:00Z"),

      resolution_note: ""

    });


    const ticket2 = await createTicket({

      code: "TCK-0002",

      title: "Internet Connection Problem",

      description: "Internet connection is very slow.",

      category: "Network",

      priority: "Medium",

      status: "In Progress",

      created_by: user2._id,

      assigned_to: agent._id,

      created_at: new Date("2026-12-09T11:00:00Z"),

      resolution_note: ""

    });


    const ticket3 = await createTicket({

      code: "TCK-0003",

      title: "Software Installation Issue",

      description: "Unable to install required software.",

      category: "Software",

      priority: "Low",

      status: "Resolved",

      created_by: user3._id,

      assigned_to: agent._id,

      created_at: new Date("2026-12-09T12:00:00Z"),

      resolution_note: "Software installed successfully."

    });


    // ====================================
    // 6. CREATE SAMPLE TICKET LOGS
    // ====================================

    await createTicketLog({

      ticket: ticket2._id,

      changed_by: agent._id,

      old_status: "Open",

      new_status: "In Progress",

      changed_at: new Date("2026-12-09T12:00:00Z")

    });


    await createTicketLog({

      ticket: ticket3._id,

      changed_by: agent._id,

      old_status: "Open",

      new_status: "In Progress",

      changed_at: new Date("2026-12-09T13:00:00Z")

    });


    await createTicketLog({

      ticket: ticket3._id,

      changed_by: agent._id,

      old_status: "In Progress",

      new_status: "Resolved",

      changed_at: new Date("2026-12-09T14:00:00Z")

    });


    // ====================================
    // 7. CREATE TICKET COUNTER
    // ====================================

    let counter = await Counter.findOne({
      name: "ticket"
    });

    if (!counter) {

      await Counter.create({

        name: "ticket",

        seq: 3

      });

      console.log("Ticket counter created");

    } else if (counter.seq < 3) {

      counter.seq = 3;

      await counter.save();

      console.log("Ticket counter updated");

    }


    // ====================================
    // 8. SUCCESS MESSAGE
    // ====================================

    console.log("\n================================");

    console.log("HELPDESK SEED COMPLETED");

    console.log("================================");

    console.log("Admin:", admin.email);

    console.log("Agent:", agent.email);

    console.log("Normal Users: 3");

    console.log("Sample Tickets: 3");

    console.log("Sample Ticket Logs: 3");

    console.log("================================");

    console.log("Database:", mongoose.connection.name);

  } catch (error) {

    console.error("SEED ERROR:", error);

    process.exitCode = 1;

  } finally {

    await mongoose.disconnect();

  }

}


// RUN SEED

seedData();
