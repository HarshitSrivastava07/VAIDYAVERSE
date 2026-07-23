import { Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import InfoPage from './pages/InfoPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/privacy"
        element={
          <InfoPage
            title="Privacy Policy"
            intro="VaidyaVerse is built for Ayurveda education with privacy-first handling of profiles, verification records, posts, messages, and moderation data."
            sections={[
              {
                heading: 'What We Collect',
                body:
                  'We collect account details, verification records, learning activity, report history, payment records, and moderation references needed to operate the platform safely.',
              },
              {
                heading: 'What We Do Not Expose',
                body:
                  'Patient identity, private verification files, raw payment credentials, and private chat access stay restricted to authorized backend and admin review flows.',
              },
              {
                heading: 'How Data Is Used',
                body:
                  'Platform data is used for authentication, verification, safety review, notifications, quiz delivery, and masked analytics that do not reveal personal identity.',
              },
            ]}
          />
        }
      />
      <Route
        path="/terms"
        element={
          <InfoPage
            title="Terms and Conditions"
            intro="VaidyaVerse is for Ayurveda education, structured clinical discussion, and professional learning between verified doctors and learners."
            sections={[
              {
                heading: 'Educational Use Only',
                body:
                  'The platform is not a replacement for emergency care, direct diagnosis, prescription misuse, or personal medical treatment.',
              },
              {
                heading: 'User Responsibilities',
                body:
                  'Doctors remain responsible for patient privacy, consent, lawful medical claims, and safe educational uploads. Users must communicate respectfully and avoid abuse or spam.',
              },
              {
                heading: 'Moderation Rights',
                body:
                  'VaidyaVerse may review, hide, remove, or restrict content, chats, or accounts to enforce privacy, safety, and legal obligations.',
              },
            ]}
          />
        }
      />
      <Route
        path="/guidelines"
        element={
          <InfoPage
            title="Community Guidelines"
            intro="Every interaction on VaidyaVerse should support respectful Ayurveda learning and protect patient privacy."
            sections={[
              {
                heading: 'Allowed Behavior',
                body:
                  'Use the platform for educational case discussion, quiz participation, professional networking, and respectful doctor-student interaction.',
              },
              {
                heading: 'Prohibited Behavior',
                body:
                  'Do not expose patient identity, make fake medical claims, misuse prescriptions, harass users, spam comments, or share content outside the app.',
              },
              {
                heading: 'Enforcement',
                body:
                  'Reported content can be reviewed, hidden, removed, or escalated by the Super Admin. Repeated or severe violations can lead to suspension or bans.',
              },
            ]}
          />
        }
      />
      <Route
        path="/data-deletion"
        element={
          <InfoPage
            title="Data Deletion"
            intro="Users can request account deletion or full data deletion review through VaidyaVerse safety and support flows."
            sections={[
              {
                heading: 'Account Deletion',
                body:
                  'Deleting an account disables login, public visibility, messaging, premium access, and active participation features.',
              },
              {
                heading: 'Retained Records',
                body:
                  'Safety, moderation, payment, and legal retention records may remain stored internally when required for compliance or fraud prevention.',
              },
              {
                heading: 'Full Deletion Requests',
                body:
                  'Eligible personal data can be deleted or anonymized after admin review, while protected retention records continue to follow legal and platform obligations.',
              },
            ]}
          />
        }
      />
    </Routes>
  );
}
