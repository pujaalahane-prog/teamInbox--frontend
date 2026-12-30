https://github.com/pujaalahane-prog/teamInbox--frontend.git





# Real-Time Chat Application — Frontend

A real-time chat application built using **React.js, JavaScript, and Socket.IO Client**, with a Node.js backend. The application allows users to send and receive messages instantly without making a separate REST API request for every new message.

## 1. Project Overview

This project demonstrates how to build a real-time messaging application using client-server communication.

### Features

- Real-time message sending and receiving.
- Two-way communication between frontend and backend.
- Socket.IO event-based communication.
- React state management for displaying messages.
- Live updates across multiple connected browser windows.
- Integration with a Node.js and Express backend.
- Can be extended with MongoDB for persistent message storage.

> Note: Features such as login, chat history, typing indicators, and user authentication must be implemented separately if they are not already present in the project.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Builds the user interface |
| JavaScript | Application logic |
| Vite | Frontend development server and build tool |
| Socket.IO Client | Real-time communication with the server |
| Node.js | Backend JavaScript runtime |
| Express.js | Backend HTTP server and REST APIs |
| Socket.IO | Real-time event-based communication on the backend |
| MongoDB | Optional database for storing messages |

## 3. Prerequisites

Install the following before starting the project:

- Node.js (LTS version recommended).
- npm, which comes with Node.js.
- Visual Studio Code or another code editor.
- Git, if you are cloning the project from a repository.

Check your installation:

```bash
node -v
npm -v
```

Both commands should display installed versions.

## 4. Project Structure

A typical project structure is:

```text
realtime-chat/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Chat.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── package.json
│   └── README.md
│
└── backend/
    ├── models/
    │   └── Message.js
    ├── routes/
    ├── server.js
    ├── .env
    └── package.json
```

The structure above is an example. Your actual folders and files may differ.

### Frontend files

- `src/main.jsx`: Entry point that renders the React application.
- `src/App.jsx`: Main application component.
- `src/components/Chat.jsx`: Chat interface and Socket.IO client logic.
- `src/index.css`: Application styling.
- `.env`: Frontend environment variables.
- `package.json`: Dependencies and npm scripts.

### Backend files

- `server.js`: Creates the Express and Socket.IO server.
- `models/Message.js`: Optional MongoDB message model.
- `routes/`: REST API routes, such as fetching chat history.
- `.env`: Backend configuration, such as the port and database connection string.

## 5. Installation and Setup

### Step 1: Open the project

Open your project folder in Visual Studio Code.

If you have separate frontend and backend folders, open two terminals.

### Step 2: Install frontend dependencies

Navigate to the frontend directory:

```bash
cd frontend
npm install
```

Install Socket.IO Client if it is not already included:

```bash
npm install socket.io-client
```

If the project uses Vite, React, and other libraries, `npm install` installs the dependencies declared in `package.json`.

### Step 3: Configure the frontend environment

Create a `.env` file in the frontend root directory:

```env
VITE_SOCKET_URL=http://localhost:5000
```

Vite exposes frontend environment variables prefixed with `VITE_`.

Use the variable in your code:

```javascript
import { io } from "socket.io-client";

const socket =












1. आतापर्यंत पूर्ण केलेलं काम
Completed / Working
A. Backend setup
- Node.js + Express backend तयार केला.
- MongoDB connection configure केला.
- Backend port 5001 वर सुरू केला.
- Nodemon development setup केला.
- Environment variables .env मध्ये configure केले.
- API health check तयार केला.
- JWT authentication आणि employee login तयार केले.
- Socket.IO backend मध्ये integrate केले.
B. Meta WhatsApp Cloud API
- Facebook Developer account तयार केला.
- Meta Developer App GPGS Connect तयार केला.
- WhatsApp Test Messaging Account connect केला.
- Test Phone Number ID configure केला.
- Webhook verification पूर्ण केली.
- Meta कडून incoming webhook events मिळवले.
- WhatsApp API वापरून outgoing text message पाठवला.
- Meta कडून message ID (wamid) मिळवला.
- Message delivery status updates प्राप्त केले.
C. MongoDB Models
खालील models तयार केले:
Model	उपयोग
Employee	Employee login आणि details
Customer	WhatsApp customers
Conversation	प्रत्येक customer ची chat
Message	Incoming आणि outgoing messages
MessageReadStatus	Employee-wise read/unread
Attachment	Images, videos, PDFs, audio
D. WhatsApp Messaging
- Incoming WhatsApp messages MongoDB मध्ये save होतात.
- Customer नसल्यास नवीन customer create होतो.
- Conversation नसल्यास नवीन conversation create होते.
- Outgoing messages Meta API द्वारे पाठवले जातात.
- Incoming आणि outgoing messages दोन्ही DB मध्ये save होतात.
- Sent, Delivered आणि Read status updates handle होतात.
- Duplicate incoming messages टाळण्यासाठी checks आहेत.
E. Employee-wise Read/Unread
- प्रत्येक active employee साठी स्वतंत्र MessageReadStatus records तयार होतात.
- एका employee ने message read केला तरी दुसऱ्या employee चा status स्वतंत्र राहतो.
- Unread count API तयार केली.
- Message read आणि conversation read-all APIs तयार केल्या.
F. Realtime Socket.IO
- Employee JWT वापरून Socket.IO authentication.
- Employees साठी shared room.
- Employee-specific rooms.
- नवीन message आल्यावर new_message event emit होतो.
- Frontend मध्ये conversation list automatically refresh होते.
- Unread count refresh होतो.
- Selected conversation चे messages refresh होतात.
G. Frontend Inbox
- React + Vite frontend तयार केला.
- Employee Login.
- Protected Inbox page.
- Conversation List.
- Chat Window.
- Incoming आणि outgoing message bubbles.
- Employee name display.
- Message timestamps.
- Delivery status ticks.
- Responsive mobile आणि desktop layout.
- TanStack Query वापरून API data management.
H. Media Attachments
- Cloudinary account connect केला.
- Images, videos, PDFs आणि audio download/upload करण्यासाठी utilities तयार केल्या.
- WhatsApp media Meta कडून download होते.
- Cloudinary वर upload होते.
- Attachment details MongoDB मध्ये save होतात.
- Message API मध्ये attachments जोडले.
- Frontend मध्ये image, video, PDF आणि audio rendering तयार केले.
- WhatsApp-style PDF card तयार केला.
- WhatsApp-style audio waveform player तयार केला.
I. Notification Sound
- notificationSound.js तयार केला.
- Web Audio API वापरून दोन-tone sound तयार केला.
- Inbox मध्ये Sound ON/OFF button जोडला.
- Sound preference localStorage मध्ये save करण्याची व्यवस्था केली.
- नवीन Socket.IO message event वर sound play करण्याची logic जोडली.
टीप: Notification sound ची final testing आणि duplicate protection अजून verify करायची आहे.
2. अजून काय बाकी आहे?
Pending / Needs Testing
मी हे priority नुसार विभागले आहे.
Phase 1 – Existing features पूर्णपणे verify करणे
काम	सध्याची स्थिती
Incoming text messages	Working
Outgoing text messages	Working
Realtime incoming messages	Working
Employee-wise read/unread	Backend तयार; 5 employees सोबत पूर्ण testing बाकी
PDF display	Card तयार; Cloudinary 401 permission issue
Video playback	Implementation आहे; final testing बाकी
Image formats	Implementation आहे; वेगवेगळे formats test करायचे
Audio playback	Custom player तयार; actual audio testing बाकी
Notification sound	Code जोडला; final testing बाकी
Duplicate message handling	Backend logic आहे; edge-case testing बाकी
Phase 2 – Shared Inbox मधील महत्त्वाचे features
ही कामं अजून implement किंवा पूर्णपणे verify करायची आहेत.

1. Employee-wise Read/Unread UI
- प्रत्येक employee चा स्वतंत्र unread count.
- Employee A ने read केले तरी Employee B कडे unread राहणे.
- सर्व पाच employees सोबत testing.
2. Outgoing Media Messages
- Image send.
- PDF/document send.
- Video send.
- Audio send.
3. Message Management
- Conversation search.
- Customer name आणि phone number search.
- Message history pagination.
- Old messages load करणे.
- Attachment preview आणि download.
4. Employee Activity
- कोणत्या employee ने reply दिला.
- कोणत्या employee ने message read केला.
- Employee-wise message history.
5. Notifications
- New message sound.
- Browser notification.
- Background notification.
- App बंद असतानाही notification साठी Web Push/FCM.
Phase 3 – Production WhatsApp Setup
सध्या आपण Meta चा Test Number वापरतो आहोत.

Production साठी:
- GPGS चा actual WhatsApp Business number connect करणे.
- Permanent Access Token configure करणे.
- Production webhook configure करणे.
- Business verification आणि number setup पूर्ण करणे.
- WhatsApp messaging limits आणि pricing तपासणे.
- Template messages configure करणे.
- 24-hour customer service window नुसार messaging test करणे.
Phase 4 – Security आणि Deployment
- API rate limiting.
- Input validation.
- File upload size आणि MIME validation.
- Employee role-based access.
- JWT expiration आणि token security.
- Webhook security.
- MongoDB indexes आणि performance.
- Mongoose deprecated new: true warning fix करून returnDocument: "after" वापरणे.
- VPS वर backend deploy करणे.
- Frontend production build deploy करणे.
- HTTPS आणि production domain configure करणे.
- PM2 आणि Nginx setup.
- MongoDB backup आणि restore strategy.
3. Project completion roadmap
खालील checklist मध्ये आपण progress track करू शकतो.
GPGS Connect – Progress Tracker
48%

10 of 21 checklist items marked complete
[x] Backend आणि MongoDB setup
[x] Employee authentication
[x] Meta WhatsApp Test API
[x] Incoming आणि outgoing text
[x] Webhook delivery statuses
[x] Socket.IO realtime
[x] Employee-wise read/unread APIs
[x] Inbox आणि Chat UI
[x] Cloudinary media upload
[x] Image/PDF/Video/Audio UI
[ ] Five employees end-to-end testing
[ ] PDF 401 permission fix
[ ] Media playback testing
[ ] Outgoing media support
[ ] Search आणि pagination
[ ] Browser notifications
[ ] Production WhatsApp number
[ ] Permanent access token
[ ] Security आणि performance testing
[ ] VPS production deployment
[ ] Backup आणि monitoring
Reset to recorded status
ही checklist planning साठी आहे. काही items चे implementation झाले असले तरी final testing बाकी आहे; त्यामुळे त्यांना अजून pending ठेवले आहे.
4. माझ्या मते आता पुढे काय करायला हवे?
मी सुचवेन की आपण लगेच production deployment कडे जाऊ नये.

आधी खालील क्रमाने काम पूर्ण करूया:
1. Cloudinary PDF 401 issue fix.
2. Image, PDF, video आणि audio सर्व media types test.
3. Notification sound test.
4. पाच employees चे independent read/unread testing.
5. Outgoing media sending.
6. त्यानंतर production WhatsApp number integration.
7. शेवटी security आणि VPS deployment.