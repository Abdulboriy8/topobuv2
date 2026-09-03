import { Icon } from '../icons.jsx';

export default function Toast({ show, msg }) {
  return (
    <div className={`toast ${show ? 'show' : ''}`}>
      {Icon.check({ width: 16, height: 16 })}
      <span>{msg}</span>
    </div>
  );
}
