# ✅ TODO & Ideas

## 🔥 Immediate Tasks (Sprint 1)

### UI/UX Improvements
- [ ] Add dark mode toggle in sidebar
- [ ] Improve responsive design for mobile
- [ ] Add loading states for buttons
- [ ] Add toast notifications for user feedback
- [ ] Create platform selection dropdown component
- [ ] Design risk level selector UI

### Core Functionality
- [ ] Integrate OpenAI API for text correction
- [ ] Create correction settings selector (checkboxes/dropdowns)
- [ ] Implement submit flow: Text → AI → Corrected Text
- [ ] Voice recording → Transcription API integration (Whisper/Web Speech API)
- [ ] Display corrected post in chat interface
- [ ] Add "Use this version" / "Try again" buttons
- [ ] Track correction iterations (limit for free tier)
- [ ] Create platform rules database (JSON)
- [ ] Add character counter for different platforms
- [ ] Save/load drafts functionality

### Backend Setup
- [ ] Set up API routes for AI calls
- [ ] Environment variables for API keys
- [ ] Rate limiting implementation
- [ ] Error handling middleware

---

## 📝 Current Sprint Tasks

### In Progress
- [x] Poster AI-style sidebar with collapsible menu
- [x] Main input textarea with auto-resize
- [x] Voice recording button with visual feedback
- [x] Send button with disabled state

### Next Up
- [ ] Platform selection dropdown
- [ ] AI provider selection
- [ ] Basic OpenAI integration
- [ ] Post generation logic

---

## 💡 Quick Ideas to Explore

- Should we add a "Copy to Clipboard" button?
- Consider adding post preview for different platforms
- Explore using Web Speech API for voice recording
- Add keyboard shortcuts (Cmd+Enter to send, Cmd+K for new post)
- Character count display with platform-specific warnings
- Save posts to local storage before sending
- Add export functionality (JSON, CSV, PDF)
- Browser extension for in-platform editing?

---

## 🐛 Known Issues

- [ ] Textarea doesn't have character limit warnings yet
- [ ] No error handling for API failures
- [ ] Voice recording doesn't actually record yet (placeholder)
- [ ] No authentication system
- [ ] No post history persistence

---

## 🎨 Design Decisions to Make

- [ ] Color scheme for risk levels (Safe/Balanced/Risk)
- [ ] Icon set for different platforms
- [ ] Layout for premium features dashboard
- [ ] Chart types for follower analytics
- [ ] Notification style (toast vs banner vs modal)

---

## 📊 Metrics to Track (Future)

- Posts generated per user
- API success/failure rates
- Average time to generate post
- User satisfaction scores
- Most used platforms
- Most used AI models
- Controversy detection accuracy

---

## 🔮 Future Experiments

- GPT-4 Vision for image analysis
- Real-time collaboration features
- Post scheduling integration (Buffer, Hootsuite)
- Browser extension
- Mobile app (React Native)
- Slack/Discord bot integration
- WordPress plugin

---

**Last Updated:** November 14, 2025

