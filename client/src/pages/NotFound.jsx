import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container">
      <div className="empty" style={{ marginTop: 60 }}>
        Page not found. <Link to="/">Go to all tools</Link>
      </div>
    </div>
  );
}