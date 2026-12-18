import "./App.css";
import { Routes, Route } from "react-router-dom";

import Layout from "./site/Layout";
import { ContactProvider } from "./site/contact";
import HomePage from "./site/pages/HomePage";
import CoursesPage from "./site/pages/CoursesPage";
import CourseDetailPage from "./site/pages/CourseDetailPage";
import TutorsPage from "./site/pages/TutorsPage";
import TutorDetailPage from "./site/pages/TutorDetailPage";
import BecomeTutorPage from "./site/pages/BecomeTutorPage";
import PastPapersPage from "./site/pages/PastPapersPage";
import NewsPage from "./site/pages/NewsPage";
import NewsArticlePage from "./site/pages/NewsArticlePage";
import ContactPage from "./site/pages/ContactPage";
import OpportunitiesPage from "./site/pages/OpportunitiesPage";
import OpportunityDetailPage from "./site/pages/OpportunityDetailPage";
import NotFoundPage from "./site/pages/NotFoundPage";
import PrivacyPolicyPage from "./site/pages/legal/PrivacyPolicyPage";
import TermsPage from "./site/pages/legal/TermsPage";
import DataDeletionPage from "./site/pages/legal/DataDeletionPage";

function App() {
  return (
    <ContactProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/tutors" element={<TutorsPage />} />
        <Route path="/tutors/:tutorId" element={<TutorDetailPage />} />
        <Route path="/become-a-tutor" element={<BecomeTutorPage />} />
        <Route path="/past-papers" element={<PastPapersPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:articleId" element={<NewsArticlePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/opportunities/:opportunityId" element={<OpportunityDetailPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </ContactProvider>
  );
}

export default App;
