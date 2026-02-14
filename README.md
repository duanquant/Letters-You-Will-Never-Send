# INFO 441 Final Project Proposal
By: Sara Duan, Hanna Pan, Ethan Chen, Nicole Ham

# Project Description
## Who is our target audience?
This application is meant for people who want to express their thoughts and feelings through written messages when they aren’t comfortable revealing their identity or speaking out loud. It focuses more on the younger demographic of students and young adults who are experiencing stress, emotional turmoil, or transitioning to new beginnings. This platform will allow people to support and advise each other through difficult times, such as losing a loved one, ending a relationship, or even getting through everyday life. It is meant to complement professional health support and therapy by providing a private space that encourages empathy and compassion.

## Why does your audience want to use your application? Please provide some sort of reasoning. 
Current platforms that support anonymous posting aren’t really anonymous. Yes, those users have the ability to create connections with other online peers and communities, but the degree of privacy and anonymity is unclear, making it difficult and risky to be vulnerable. There are also other existing platforms that encourage public sharing, but users often feel exposed knowing their thoughts are permanently online and traceable, even if deleted. The reality is that in the online space right now, most people are afraid and hesitant to be truly honest. 

Our audience wants a space where they feel comfortable writing and expressing themselves. They want a space where they can be unapologetically authentic. Letters You’ll Never Send is a platform that enables just that: it’s a place where users can truly anonymously write letters without worry or pressure, addressed to whoever they want, while receiving gentle support from others who may relate. 

## Why do you as developers want to build this application?
As developers, we want to build this application because we believe in using technology to enhance, support, and cultivate human connection. Technology is robust and is equally a creative outlet for many individuals across all disciplines and usages. For that reason, we want to explore how we can use software to create a socially safe, creative, and comfortable environment for all users. We plan to incorporate features such as content moderation, supportive user interaction, anonymous posting, and mutual emotional content discovery to foster a warm and reflective experience. Overall, we hope to provide a space where users feel emotionally safe and are willing to be honest about their own emotions. 

# Technical Description
## Architecture Overview
tbd blah blah

## Summary Table for User Stories
| Priority | User       | Description                                                                 | Technical Implementation                                                                                                      |
|----------|------------|-----------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------|
| P0       | As a user  | I want to create an account where the system assigns me an anonymous display name so my identity is protected while my content persists. | Server generates a system-generated anonymous display name and identifier and is stored in a database using **MongoDB**.         |
| P0       | As a user  | I want to write a letter I’ll never send so I can express something privately or anonymously. | Letters sent from client to server are validated by the **Express** server and stored in a **MongoDB** database with information on its visibility and moderation status. |
| P0       | As a user  | I want to browse public letters by mood or tag so I can find messages I relate to. | A **REST API** retrieves public letters and the server filters them in the **MongoDB** database based on the user's criteria.                                                   |
| P0       | As a user  | I want to view a single letter and read supportive notes attached to it.     | Letter content and supportive notes attached to each letter/post are fetched and displayed together using **REST APIs**.                         |
| P0       | As a user  | I want to leave a short supportive note on a letter so I can respond with care. | Client can add a supportive note to another letter via the **REST API**, and the note is stored in a **MongoDB** database, linked to the original letter.     |
| P1       | As a user  | I want to edit or delete my own letter so I can correct or remove it.        | Server verifies ownership via **Express middleware** before allowing users to update or remove the letter.                                              |
| P1       | As a user  | I want to report a letter or note that feels unsafe so the space remains supportive. | Clients can report the content via the **REST API** and have that content excluded from future queries. If a post exceeds a certain number of reports, the letter will be removed. Content/letters being moderated will be stored in a database. |
| P2       | As a user  | I want to be notified when someone replies to my letter.                    | Server sends close to real-time updates via **Websockets** when clients receive notes or respond to their letter.                                |


## API Endpoints
Identity
- POST /api/auth/signup (create account: username + password → system assigns displayName)
- POST /api/auth/login (authenticate user)
- GET  /api/auth/me (return current authenticated user, including displayName)
- POST /api/auth/logout (logout)

Letters
- GET    /api/letters (retrieve public letters)
- POST   /api/letters (create a new letter)
- GET    /api/letters/:id (retrieve a single letter)
- PATCH  /api/letters/:id (update a letter)
- DELETE /api/letters/:id (delete a letter)

Supportive Notes
- GET  /api/letters/:id/notes (retrieve notes for a letter)
- POST /api/letters/:id/notes (add a supportive note)

Moderation
- POST /api/reports (report a letter or note)
- GET  /api/mod/flagged (moderators can retrieve flagged content)
- PATCH /api/mod/letters/:id/status (update letter moderation status)
- PATCH /api/mod/notes/:id/status (update note moderation status)

## Appendix: Database Schemas
User
- _id: ObjectId
- username: String (unique)
- passwordHash: String
- displayName: String (system-generated, unique)
- createdAt: Date

Letter
- _id: ObjectId
- authorId: ObjectId (ref User)
- recipientType: String (person, past_self, future_self, unsent)
- recipientLabel: String (optional label like "my mom", "younger me")
- title: String
- body: String
- tags: [String]
- visibility: "public" | "private"
- status: "visible" | "flagged" | "hidden"
- createdAt: Date
- updatedAt: Date

Note
- _id: ObjectId
- letterId: ObjectId (ref Letter)
- authorId: ObjectId (ref User)
- body: String
- status: "visible" | "flagged" | "hidden"
- createdAt: Date

Report
- _id: ObjectId
- targetType: "letter" | "note"
- targetId: ObjectId
- reporterId: ObjectId (ref User)
- reason: String
- createdAt: Date
