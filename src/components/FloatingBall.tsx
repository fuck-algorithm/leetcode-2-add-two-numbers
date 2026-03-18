import { useState } from 'react'
import qrImage from '../assets/wechat-group-qr.png'
import './FloatingBall.css'

export function FloatingBall() {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="floating-ball-container"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid="floating-ball"
    >
      <button type="button" className="floating-ball" aria-label="加入算法交流群">
        <svg viewBox="0 0 24 24" className="group-icon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M8 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm8 1a2.8 2.8 0 1 1 0 5.6A2.8 2.8 0 0 1 16 6ZM2.6 19.2c0-3.1 2.6-5.6 5.8-5.6s5.8 2.5 5.8 5.6v1.2H2.6v-1.2Zm11.7 1.2v-1c0-1.6-.5-3.1-1.3-4.3 2.3-.3 4.5 1.4 4.9 3.7.1.3.1.7.1 1v.6h-3.7Z"
          />
        </svg>
        <span>交流群</span>
      </button>

      {hovered ? (
        <div className="qr-popup" data-testid="qr-popup">
          <img src={qrImage} alt="算法交流群二维码" className="qr-image" data-testid="qr-image" />
          <p className="qr-text">微信扫码发送“leetcode”加入算法交流群</p>
        </div>
      ) : null}
    </div>
  )
}
