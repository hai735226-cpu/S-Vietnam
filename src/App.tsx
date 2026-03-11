/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Stage, Layer, Rect, Text, Group, Image as KonvaImage } from 'react-konva';
import useImage from 'use-image';
import confetti from 'canvas-confetti';
import { 
  Coins, 
  Shield, 
  BookOpen, 
  ScrollText, 
  Trophy, 
  RefreshCw, 
  CheckCircle2, 
  XCircle,
  Hammer,
  Castle,
  Info,
  Sparkles,
  User,
  GraduationCap,
  Volume2,
  VolumeX,
  SkipForward,
  Lightbulb,
  Download
} from 'lucide-react';

// --- Các loại dữ liệu (Types) ---
type Category = 'Kinh tế' | 'Chính trị - Hành chính' | 'Quân sự' | 'Văn hóa - Giáo dục';
type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';

interface Policy {
  id: string;
  text: string;
  category: Category;
  explanation: string;
  difficulty: Difficulty[];
  blankText?: string; // Câu hỏi điền vào chỗ trống cho chế độ Khó
  answer?: string;    // Đáp án đúng cho chế độ Khó
}

// --- Dữ liệu trò chơi mở rộng (Expanded Data) ---
const POLICIES: Policy[] = [
  // KINH TẾ
  { 
    id: 'kt1', 
    text: 'Phát hành tiền giấy Thông bảo hội sao', 
    category: 'Kinh tế', 
    explanation: 'Đây là loại tiền giấy đầu tiên trong lịch sử Việt Nam, thay thế tiền đồng để tập trung đồng cho quân sự.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Hồ Quý Ly cho phát hành tiền ____ Thông bảo hội sao vào năm 1396.',
    answer: 'giấy'
  },
  { 
    id: 'kt2', 
    text: 'Phép hạn điền', 
    category: 'Kinh tế', 
    explanation: 'Hạn chế diện tích ruộng đất tư hữu của quý tộc, quan lại để tăng quỹ đất nhà nước.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Chính sách ____ nhằm hạn chế diện tích ruộng đất tư hữu của quý tộc.',
    answer: 'hạn điền'
  },
  { 
    id: 'kt3', 
    text: 'Phép hạn nô', 
    category: 'Kinh tế', 
    explanation: 'Hạn chế số lượng nô tì của vương hầu, quý tộc, chuyển một phần thành dân tự do để thu thuế.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Phép ____ quy định số lượng nô tì tối đa mà vương hầu, quý tộc được phép có.',
    answer: 'hạn nô'
  },
  { 
    id: 'kt4', 
    text: 'Thống nhất đơn vị đo lường', 
    category: 'Kinh tế', 
    explanation: 'Giúp việc giao thương, thu thuế và quản lý kinh tế trở nên minh bạch, đồng bộ hơn.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Hồ Quý Ly đã cho thống nhất các đơn vị ____ trên toàn quốc.',
    answer: 'đo lường'
  },
  {
    id: 'kt7',
    text: 'Xây dựng kho tàng dự trữ lương thực',
    category: 'Kinh tế',
    explanation: 'Nhà Hồ chú trọng xây dựng các kho lương lớn để đảm bảo hậu cần cho quân đội và cứu đói cho dân.',
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Nhà Hồ chú trọng xây dựng các kho ____ lớn để đảm bảo hậu cần.',
    answer: 'lương'
  },
  { 
    id: 'kt5', 
    text: 'Cải cách thuế tô, thuế dung', 
    category: 'Kinh tế', 
    explanation: 'Thay đổi cách thu thuế dựa trên diện tích ruộng đất và nhân khẩu một cách công bằng hơn.', 
    difficulty: ['Khó'],
    blankText: 'Hồ Quý Ly thực hiện cải cách thuế ____ và thuế dung để tăng ngân sách.',
    answer: 'tô'
  },
  {
    id: 'kt6',
    text: 'Định lại thuế nhân khẩu',
    category: 'Kinh tế',
    explanation: 'Thuế nhân khẩu được đánh vào những người có ruộng, người không có ruộng được miễn.',
    difficulty: ['Khó'],
    blankText: 'Thuế ____ dưới thời nhà Hồ chỉ đánh vào những người có ruộng.',
    answer: 'nhân khẩu'
  },

  // CHÍNH TRỊ - HÀNH CHÍNH
  { 
    id: 'ct1', 
    text: 'Đổi tên nước thành Đại Ngu', 
    category: 'Chính trị - Hành chính', 
    explanation: '"Đại Ngu" có nghĩa là sự yên vui lớn, thể hiện khát vọng thái bình của triều đại mới.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Năm 1400, Hồ Quý Ly lên ngôi và đổi tên nước thành ____.',
    answer: 'Đại Ngu'
  },
  { 
    id: 'ct2', 
    text: 'Dời đô về Tây Đô (Thanh Hóa)', 
    category: 'Chính trị - Hành chính', 
    explanation: 'Xây dựng kinh đô mới kiên cố bằng đá để chuẩn bị kháng chiến lâu dài chống quân Minh.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Kinh đô mới của nhà Hồ được xây dựng tại Thanh Hóa, gọi là ____.',
    answer: 'Tây Đô'
  },
  { 
    id: 'ct3', 
    text: 'Quy định lại quan chế', 
    category: 'Chính trị - Hành chính', 
    explanation: 'Cải tổ bộ máy chính quyền, giảm bớt quyền lực của quý tộc nhà Trần cũ.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Hồ Quý Ly đã quy định lại ____ để tinh giản bộ máy hành chính.',
    answer: 'quan chế'
  },
  { 
    id: 'ct4', 
    text: 'Lập sổ hộ tịch trên quy mô lớn', 
    category: 'Chính trị - Hành chính', 
    explanation: 'Quản lý nhân khẩu chặt chẽ để thu thuế, tuyển quân và kiểm soát xã hội.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Việc lập sổ ____ giúp nhà Hồ quản lý nhân khẩu và tuyển quân hiệu quả.',
    answer: 'hộ tịch'
  },
  {
    id: 'ct8',
    text: 'Đào kênh, đắp đường giao thông',
    category: 'Chính trị - Hành chính',
    explanation: 'Nhà Hồ đẩy mạnh việc đào kênh ngòi và đắp đường để thuận tiện cho việc hành quân và vận chuyển.',
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Nhà Hồ đẩy mạnh việc đào ____ ngòi và đắp đường để thuận tiện giao thông.',
    answer: 'kênh'
  },
  { 
    id: 'ct5', 
    text: 'Cải tổ hệ thống lộ, phủ, huyện', 
    category: 'Chính trị - Hành chính', 
    explanation: 'Chia lại địa giới hành chính để tăng cường sự quản lý của trung ương xuống địa phương.', 
    difficulty: ['Khó'],
    blankText: 'Nhà Hồ chia cả nước thành các đơn vị hành chính: ____, phủ, châu, huyện.',
    answer: 'lộ'
  },
  {
    id: 'ct6',
    text: 'Đặt chức Sát phóng sứ',
    category: 'Chính trị - Hành chính',
    explanation: 'Chức quan này có nhiệm vụ giám sát, kiểm tra các quan lại ở địa phương.',
    difficulty: ['Khó'],
    blankText: 'Để giám sát quan lại địa phương, Hồ Quý Ly đặt chức ____.',
    answer: 'Sát phóng sứ'
  },
  {
    id: 'ct7',
    text: 'Phế truất vua Trần Thiếu Đế',
    category: 'Chính trị - Hành chính',
    explanation: 'Năm 1400, Hồ Quý Ly phế truất cháu ngoại là Trần Thiếu Đế để lập ra nhà Hồ.',
    difficulty: ['Khó'],
    blankText: 'Vị vua cuối cùng của nhà Trần bị Hồ Quý Ly phế truất là ____.',
    answer: 'Trần Thiếu Đế'
  },

  // QUÂN SỰ
  { 
    id: 'qs1', 
    text: 'Chế tạo súng Thần cơ', 
    category: 'Quân sự', 
    explanation: 'Hồ Nguyên Trừng sáng tạo ra loại súng thần công có sức công phá lớn, hiện đại nhất khu vực bấy giờ.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Hồ Nguyên Trừng đã chế tạo thành công súng ____ có sức công phá lớn.',
    answer: 'Thần cơ'
  },
  { 
    id: 'qs2', 
    text: 'Đóng thuyền chiến Cổ lâu', 
    category: 'Quân sự', 
    explanation: 'Loại thuyền chiến lớn có hai tầng, chốt thép, giúp tăng cường khả năng chiến đấu trên sông biển.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Loại thuyền chiến lớn có hai tầng của nhà Hồ được gọi là thuyền ____.',
    answer: 'Cổ lâu'
  },
  { 
    id: 'qs3', 
    text: 'Xây dựng thành lũy đá kiên cố', 
    category: 'Quân sự', 
    explanation: 'Thành Nhà Hồ được xây bằng những khối đá khổng lồ, là di sản văn hóa thế giới độc đáo.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Thành Nhà Hồ được xây dựng bằng những khối ____ khổng lồ.',
    answer: 'đá'
  },
  { 
    id: 'qs4', 
    text: 'Luyện tập võ nghệ, duyệt binh', 
    category: 'Quân sự', 
    explanation: 'Tăng cường sức mạnh chiến đấu và tinh thần kỷ luật cho quân đội chính quy.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Nhà Hồ thường xuyên tổ chức ____ để kiểm tra sức mạnh quân đội.',
    answer: 'duyệt binh'
  },
  {
    id: 'qs7',
    text: 'Thực hiện chính sách Ngụ binh ư nông',
    category: 'Quân sự',
    explanation: 'Gửi binh ở nhà nông, vừa đảm bảo sản xuất vừa sẵn sàng chiến đấu khi có biến.',
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Chính sách ____ binh ư nông giúp nhà Hồ duy trì quân đội đông đảo.',
    answer: 'Ngụ'
  },
  { 
    id: 'qs5', 
    text: 'Xây dựng phòng tuyến sông Hồng', 
    category: 'Quân sự', 
    explanation: 'Hệ thống phòng thủ dọc sông Hồng nhằm ngăn chặn bước tiến của quân xâm lược từ phương Bắc.', 
    difficulty: ['Khó'],
    blankText: 'Phòng tuyến quân sự quan trọng nhất của nhà Hồ nằm dọc theo sông ____.',
    answer: 'Hồng'
  },
  {
    id: 'qs6',
    text: 'Chế tạo hỏa hổ',
    category: 'Quân sự',
    explanation: 'Một loại vũ khí phun lửa gây khiếp sợ cho quân thù trên chiến trường.',
    difficulty: ['Khó'],
    blankText: 'Bên cạnh súng thần công, nhà Hồ còn chế tạo vũ khí phun lửa gọi là ____.',
    answer: 'hỏa hổ'
  },

  // VĂN HÓA - GIÁO DỤC
  { 
    id: 'vh1', 
    text: 'Đề cao chữ Nôm', 
    category: 'Văn hóa - Giáo dục', 
    explanation: 'Khẳng định ý thức tự cường dân tộc, đưa chữ Nôm vào đời sống chính trị và văn chương.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Hồ Quý Ly là vị vua rất đề cao chữ ____ trong văn hóa và giáo dục.',
    answer: 'Nôm'
  },
  { 
    id: 'vh2', 
    text: 'Dùng chữ Nôm để thi cử', 
    category: 'Văn hóa - Giáo dục', 
    explanation: 'Khuyến khích việc học tập quốc âm, làm cho giáo dục gần gũi hơn với người dân.', 
    difficulty: ['Dễ', 'Trung bình', 'Khó'],
    blankText: 'Lần đầu tiên trong lịch sử, chữ Nôm được đưa vào nội dung ____.',
    answer: 'thi cử'
  },
  { 
    id: 'vh3', 
    text: 'Sửa đổi chế độ thi cử', 
    category: 'Văn hóa - Giáo dục', 
    explanation: 'Bỏ lối học vẹt, chú trọng thực tài và khả năng giải quyết vấn đề thực tế của đất nước.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Cải cách giáo dục của nhà Hồ nhằm loại bỏ lối học ____, chú trọng thực tài.',
    answer: 'vẹt'
  },
  { 
    id: 'vh4', 
    text: 'Dịch các sách kinh điển ra chữ Nôm', 
    category: 'Văn hóa - Giáo dục', 
    explanation: 'Giúp tri thức không còn là đặc quyền của tầng lớp tinh hoa biết chữ Hán.', 
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Hồ Quý Ly đã tự mình dịch kinh ____ ra chữ Nôm để dạy cho hậu phi và cung nữ.',
    answer: 'Thi'
  },
  {
    id: 'vh7',
    text: 'Thành lập Quảng tế thự',
    category: 'Văn hóa - Giáo dục',
    explanation: 'Đây là cơ quan y tế chuyên trách việc chữa bệnh cho nhân dân và quân đội.',
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Cơ quan y tế chuyên chữa bệnh cho dân dưới thời nhà Hồ là ____ tế thự.',
    answer: 'Quảng'
  },
  {
    id: 'vh8',
    text: 'Khuyến khích học tập toán học',
    category: 'Văn hóa - Giáo dục',
    explanation: 'Nhà Hồ đưa toán học vào nội dung thi cử, thể hiện tư tưởng thực tiễn và khoa học.',
    difficulty: ['Trung bình', 'Khó'],
    blankText: 'Nhà Hồ đưa môn ____ học vào nội dung thi cử để tuyển chọn nhân tài.',
    answer: 'toán'
  },
  { 
    id: 'vh5', 
    text: 'Chấn chỉnh Phật giáo, Đạo giáo', 
    category: 'Văn hóa - Giáo dục', 
    explanation: 'Hạn chế sự phát triển quá mức của các tôn giáo này để tập trung nguồn lực cho nhà nước.', 
    difficulty: ['Khó'],
    blankText: 'Nhà Hồ thực hiện chính sách sát hạch ____ để loại bỏ những người không đủ đức độ.',
    answer: 'tăng lữ'
  },
  {
    id: 'vh6',
    text: 'Soạn sách Minh Đạo',
    category: 'Văn hóa - Giáo dục',
    explanation: 'Tác phẩm của Hồ Quý Ly nhằm phê phán lối học giáo điều và đề cao tư tưởng thực tiễn.',
    difficulty: ['Khó'],
    blankText: 'Tác phẩm nổi tiếng của Hồ Quý Ly dùng để phê phán Nho giáo giáo điều là sách ____.',
    answer: 'Minh Đạo'
  },
];

const CATEGORIES: { name: Category; icon: React.ReactNode; color: string; lightColor: string }[] = [
  { name: 'Kinh tế', icon: <Coins className="w-6 h-6" />, color: '#B45309', lightColor: '#FEF3C7' },
  { name: 'Chính trị - Hành chính', icon: <ScrollText className="w-6 h-6" />, color: '#991B1B', lightColor: '#FEE2E2' },
  { name: 'Quân sự', icon: <Shield className="w-6 h-6" />, color: '#1E293B', lightColor: '#F1F5F9' },
  { name: 'Văn hóa - Giáo dục', icon: <BookOpen className="w-6 h-6" />, color: '#065F46', lightColor: '#D1FAE5' },
];

export default function App() {
  const [score, setScore] = useState(0);
  const [remainingPolicies, setRemainingPolicies] = useState<Policy[]>([]);
  const [currentPolicy, setCurrentPolicy] = useState<Policy | null>(null);
  const [placedPolicies, setPlacedPolicies] = useState<Record<Category, Policy[]>>({
    'Kinh tế': [],
    'Chính trị - Hành chính': [],
    'Quân sự': [],
    'Văn hóa - Giáo dục': [],
  });
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const [showInstructions, setShowInstructions] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [disabledCategories, setDisabledCategories] = useState<string[]>([]);
  const [revealedChars, setRevealedChars] = useState<number>(0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [userInput, setUserInput] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  
  // Thông tin học sinh
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // --- Audio Effects ---
  const playSound = (type: 'success' | 'error' | 'hint') => {
    const successUrl = 'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3';
    const errorUrl = 'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3';
    const hintUrl = 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3';
    
    let url = successUrl;
    if (type === 'error') url = errorUrl;
    if (type === 'hint') url = hintUrl;
    
    const audio = new Audio(url);
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Audio play blocked:', e));
  };

  // --- Assets ---
  const [studentImg] = useImage('https://cdn-icons-png.flaticon.com/512/3449/3449642.png'); // Cute student icon
  const [wallImg] = useImage('https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Thanh_nha_Ho_1.jpg/1200px-Thanh_nha_Ho_1.jpg'); // Authentic stone wall texture

  // --- Speech Synthesis ---
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const playInstructions = () => {
    const text = "Chào mừng bạn đến với trò chơi Kiến trúc sư Đại Ngu. Nhiệm vụ của bạn là kéo những viên gạch chứa các chính sách cải cách của Hồ Quý Ly vào đúng bốn lĩnh vực: Kinh tế, Chính trị, Quân sự và Văn hóa Giáo dục. Mỗi câu trả lời đúng bạn sẽ được cộng mười điểm, trả lời sai sẽ bị trừ năm điểm. Hãy cố gắng xây dựng Thành Nhà Hồ thật vững chắc nhé!";
    speak(text);
  };

  // --- Resize Logic ---
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [gameState]);

  // --- Game Logic ---
  const initGame = useCallback((difficulty: Difficulty) => {
    if (!studentName.trim() || !studentClass.trim()) {
      alert("Vui lòng nhập đầy đủ Tên và Lớp để bắt đầu nhé!");
      return;
    }
    
    // Lọc chính sách theo cấp độ
    const filteredPolicies = POLICIES.filter(p => p.difficulty.includes(difficulty));
    const shuffled = [...filteredPolicies].sort(() => Math.random() - 0.5);
    
    setRemainingPolicies(shuffled);
    setCurrentPolicy(shuffled[0]);
    setPlacedPolicies({
      'Kinh tế': [],
      'Chính trị - Hành chính': [],
      'Quân sự': [],
      'Văn hóa - Giáo dục': [],
    });
    setScore(0);
    setHintsUsed(0);
    setDisabledCategories([]);
    setRevealedChars(0);
    setSelectedDifficulty(difficulty);
    setUserInput('');
    setIsVerified(false);
    setGameState('playing');
    setFeedback(null);
  }, [studentName, studentClass]);

  const handleVerify = () => {
    if (!currentPolicy || !userInput.trim()) return;

    const isCorrect = userInput.trim().toLowerCase() === currentPolicy.answer?.toLowerCase();
    
    if (isCorrect) {
      playSound('success');
      
      if (selectedDifficulty === 'Trung bình') {
        // Chế độ Trung bình: Tự động phân loại và chuyển câu tiếp theo
        setScore(prev => prev + 15); // Tổng điểm cho 1 bước (10 + 5 thưởng)
        setPlacedPolicies(prev => ({
          ...prev,
          [currentPolicy.category]: [...prev[currentPolicy.category], currentPolicy]
        }));
        
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        const successMsg = `Chính xác! ${currentPolicy.explanation}`;
        setFeedback({ type: 'success', message: successMsg });
        
        const nextRemaining = remainingPolicies.slice(1);
        setRemainingPolicies(nextRemaining);
        setDisabledCategories([]);
        setRevealedChars(0);
        
        if (nextRemaining.length === 0) {
          setTimeout(() => {
            setGameState('end');
          }, 3000);
        } else {
          setTimeout(() => {
            setCurrentPolicy(nextRemaining[0]);
            setUserInput('');
            setFeedback(null);
          }, 3000);
        }
      } else {
        // Chế độ Khó: Chỉ xác nhận, chờ kéo thả
        setIsVerified(true);
        setScore(prev => prev + 5); // Thưởng điểm khi điền đúng
        setFeedback({ type: 'success', message: 'Chính xác! Bây giờ hãy chọn lĩnh vực tương ứng cho chính sách này.' });
        setTimeout(() => setFeedback(null), 2000);
      }
    } else {
      playSound('error');
      setScore(prev => Math.max(0, prev - 5));
      setFeedback({ type: 'error', message: 'Chưa đúng rồi! Hãy thử lại nhé.' });
      setTimeout(() => setFeedback(null), 2000);
    }
  };

  const handleSkip = () => {
    if (!currentPolicy || feedback) return;

    playSound('error');
    setScore(prev => Math.max(0, prev - 2)); // Trừ 2 điểm khi bỏ qua
    
    const correctAns = selectedDifficulty === 'Dễ' ? currentPolicy.category : (currentPolicy.answer || currentPolicy.category);
    setFeedback({ 
      type: 'error', 
      message: `Đã bỏ qua! Đáp án đúng là: ${correctAns}.` 
    });

    const nextRemaining = remainingPolicies.slice(1);
    setRemainingPolicies(nextRemaining);
    setDisabledCategories([]);
    setRevealedChars(0);
    
    if (nextRemaining.length === 0) {
      setTimeout(() => {
        setGameState('end');
      }, 2500);
    } else {
      setTimeout(() => {
        setCurrentPolicy(nextRemaining[0]);
        setUserInput('');
        setIsVerified(false);
        setFeedback(null);
      }, 2500);
    }
  };

  const handleHint = () => {
    if (!currentPolicy || feedback || hintsUsed >= 2 || score < 5) {
      if (hintsUsed >= 2) setFeedback({ type: 'error', message: 'Bạn đã hết lượt gợi ý!' });
      else if (score < 5) setFeedback({ type: 'error', message: 'Bạn không đủ điểm để đổi gợi ý!' });
      return;
    }

    setScore(prev => prev - 5);
    setHintsUsed(prev => prev + 1);
    playSound('hint');

    if (selectedDifficulty === 'Trung bình' || (selectedDifficulty === 'Khó' && !isVerified)) {
      // Gợi ý 1 chữ cái: Điền trực tiếp vào ô nhập liệu
      const nextRevealed = revealedChars + 1;
      setRevealedChars(nextRevealed);
      const answer = currentPolicy.answer || '';
      const hintText = answer.substring(0, nextRevealed);
      setUserInput(hintText);
      setFeedback(null); // Không hiện overlay thông báo
    } else {
      // Gợi ý 50/50 cho kéo thả
      const correctCat = currentPolicy.category;
      const otherCats = CATEGORIES.filter(c => c.name !== correctCat).map(c => c.name);
      
      // Xáo trộn và lấy 2 cái sai để loại bỏ
      const toDisable = otherCats.sort(() => Math.random() - 0.5).slice(0, 2);
      setDisabledCategories(toDisable);
      setFeedback({ type: 'success', message: 'Gợi ý 50/50: Đã loại bỏ 2 phương án sai!' });
    }
    
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDrop = (category: Category) => {
    if (!currentPolicy || feedback || disabledCategories.includes(category)) return;

    // Nếu là chế độ Khó, phải điền đúng ô trống trước
    if (selectedDifficulty === 'Khó' && !isVerified) {
      setFeedback({ type: 'error', message: 'Bạn cần điền đúng vào ô trống trước khi phân loại!' });
      setTimeout(() => setFeedback(null), 2000);
      return;
    }

    if (currentPolicy.category === category) {
      playSound('success');
      setScore(prev => prev + 10);
      setPlacedPolicies(prev => ({
        ...prev,
        [category]: [...prev[category], currentPolicy]
      }));
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const successMsg = `Tuyệt vời! ${currentPolicy.explanation}`;
      setFeedback({ type: 'success', message: successMsg });
      
      const nextRemaining = remainingPolicies.slice(1);
      setRemainingPolicies(nextRemaining);
      setDisabledCategories([]);
      setRevealedChars(0);
      
      if (nextRemaining.length === 0) {
        setTimeout(() => {
          setGameState('end');
        }, 3000);
      } else {
        setTimeout(() => {
          setCurrentPolicy(nextRemaining[0]);
          setUserInput('');
          setIsVerified(false);
          setFeedback(null);
        }, 3000);
      }
    } else {
      playSound('error');
      setScore(prev => Math.max(0, prev - 5));
      const errorMsg = 'Chưa đúng rồi! Hãy suy nghĩ kỹ lại xem chính sách này thuộc lĩnh vực nào nhé.';
      setFeedback({ type: 'error', message: errorMsg });
      setTimeout(() => setFeedback(null), 2000);
    }
  };

  const getRank = () => {
    if (score >= 150) return "Đại Hành Khiển (Kiến trúc sư Thiên tài)";
    if (score >= 100) return "Thượng Thư (Kiến trúc sư Tài ba)";
    if (score >= 50) return "Thị Lang (Kiến trúc sư Tập sự)";
    return "Dân binh (Cần cố gắng hơn)";
  };

  const downloadResult = () => {
    const content = `
      CHỨNG NHẬN HOÀN THÀNH CÔNG TRÌNH XÂY DỰNG THÀNH NHÀ HỒ
      ====================================================
      
      Kiến trúc sư: ${studentName}
      Lớp: ${studentClass}
      
      KẾT QUẢ ĐẠT ĐƯỢC:
      -----------------
      Điểm số: ${score}
      Danh hiệu: ${getRank()}
      Ngày hoàn thành: ${new Date().toLocaleString('vi-VN')}
      
      "Các bạn học sinh lớp 11 thật xuất sắc! Những viên gạch tri thức này 
      sẽ giúp Thành Nhà Hồ vững chãi ngàn thu. Hãy tiếp tục học tập tốt 
      để xây dựng đất nước Việt Nam hùng cường nhé!"
      
      ----------------------------------------------------
      Học Lịch Sử thật vui - Kiến trúc sư Đại Ngu © 2026
    `;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KetQua_ThanhNhaHo_${studentName.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-[#1A202C] font-sans selection:bg-yellow-200 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="bg-[#EF4444] text-white p-4 shadow-md flex justify-between items-center z-20 border-b-4 border-[#B91C1C]">
        <div className="flex items-center gap-3">
          <div className="bg-white p-2 rounded-lg shadow-sm">
            <Castle className="w-6 h-6 text-[#EF4444]" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight italic">Kiến trúc sư Đại Ngu</h1>
            <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Dành cho học sinh lớp 11</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 md:gap-6">
          {gameState === 'playing' && (
            <div className="hidden md:flex flex-col items-end text-xs font-bold opacity-90">
              <span>{studentName}</span>
              <span>Lớp: {studentClass}</span>
            </div>
          )}
          <div className="bg-[#B91C1C] px-4 py-1.5 rounded-2xl border-2 border-white/20 flex items-center gap-2 shadow-inner">
            <Trophy className="w-5 h-5 text-yellow-300" />
            <span className="font-mono font-black text-xl text-white">{score}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 relative flex flex-col max-w-7xl mx-auto w-full p-4 gap-4 overflow-hidden">
        {gameState === 'start' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-6"
          >
            <div className="relative max-w-3xl w-full">
              <div className="bg-white p-4 rounded-3xl shadow-2xl border-4 border-red-100 overflow-hidden">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Th%C3%A0nh_nh%C3%A0_H%E1%BB%93_-_C%E1%BB%95ng_Nam.jpg/1200px-Th%C3%A0nh_nh%C3%A0_H%E1%BB%93_-_C%E1%BB%95ng_Nam.jpg" 
                  alt="Thành Nhà Hồ - Di sản Văn hóa Thế giới" 
                  className="rounded-2xl w-full h-[250px] md:h-[350px] object-cover shadow-inner"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="mt-6 space-y-2">
                <h2 className="text-3xl md:text-5xl font-black text-[#B91C1C] tracking-tighter italic">
                  XÂY DỰNG THÀNH NHÀ HỒ
                </h2>
                <p className="text-sm md:text-lg font-medium text-slate-600 max-w-2xl mx-auto leading-relaxed">
                  Chào các bạn học sinh lớp 11! Hãy nhập thông tin để bắt đầu hành trình xây dựng quốc gia cùng Hồ Quý Ly nhé! 🧱✨
                </p>
              </div>
            </div>

            {/* Form nhập thông tin */}
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border-4 border-red-50 w-full max-w-md space-y-4">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-red-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Họ và tên của bạn..." 
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border-2 border-slate-100 focus:border-red-400 focus:ring-0 outline-none font-bold transition-all"
                  />
                </div>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-red-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Lớp (ví dụ: 11A1)..." 
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border-2 border-slate-100 focus:border-red-400 focus:ring-0 outline-none font-bold transition-all"
                  />
                </div>
                
                <div className="pt-2">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Chọn cấp độ thử thách:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Dễ', 'Trung bình', 'Khó'] as Difficulty[]).map((level) => (
                      <motion.button
                        key={level}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => initGame(level)}
                        className={`py-3 rounded-xl font-black text-sm transition-all shadow-sm ${
                          level === 'Dễ' ? 'bg-emerald-500 text-white shadow-emerald-700/40' :
                          level === 'Trung bình' ? 'bg-amber-500 text-white shadow-amber-700/40' :
                          'bg-red-600 text-white shadow-red-800/40'
                        }`}
                      >
                        {level}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            {/* Canvas Game Area (Konva) */}
            <div 
              ref={containerRef}
              className="h-64 md:h-80 bg-slate-100 rounded-3xl shadow-xl border-4 border-red-200 relative overflow-hidden"
            >
              {dimensions.width > 0 && (
                <Stage width={dimensions.width} height={dimensions.height}>
                  <Layer>
                    {/* Background Wall */}
                    {wallImg && (
                      <KonvaImage
                        image={wallImg}
                        width={dimensions.width}
                        height={dimensions.height}
                        opacity={0.1}
                      />
                    )}

                    <AnimatePresence mode="wait">
                      {currentPolicy && !feedback && (
                        <Group 
                          x={dimensions.width / 2 - 150} 
                          y={dimensions.height / 2 - 40}
                          draggable
                          onDragEnd={(e) => {
                            e.target.to({ x: dimensions.width / 2 - 150, y: dimensions.height / 2 - 40, duration: 0.2 });
                          }}
                        >
                          {/* Student Avatar */}
                          {studentImg && (
                            <KonvaImage
                              image={studentImg}
                              x={110}
                              y={-80}
                              width={80}
                              height={80}
                            />
                          )}

                          {/* Brick */}
                          <Rect
                            width={300}
                            height={100}
                            fill="#94A3B8"
                            cornerRadius={8}
                            shadowBlur={10}
                            shadowColor="#334155"
                            shadowOpacity={0.3}
                            stroke="#475569"
                            strokeWidth={4}
                          />
                          {/* Brick Texture Lines */}
                          <Rect x={10} y={10} width={280} height={2} fill="#ffffff20" />
                          <Rect x={10} y={90} width={280} height={2} fill="#00000020" />

                          <Text
                            text={(selectedDifficulty === 'Khó' || selectedDifficulty === 'Trung bình') && !isVerified ? currentPolicy.blankText : currentPolicy.text}
                            width={260}
                            height={80}
                            x={20}
                            y={10}
                            fontSize={16}
                            fontStyle="bold"
                            fontFamily="sans-serif"
                            fill="#F8FAFC"
                            align="center"
                            verticalAlign="middle"
                          />
                        </Group>
                      )}
                    </AnimatePresence>
                  </Layer>
                </Stage>
              )}

              {/* Input for Medium and Hard Mode */}
              {(selectedDifficulty === 'Khó' || selectedDifficulty === 'Trung bình') && currentPolicy && !isVerified && !feedback && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-20">
                  <div className="bg-white p-2 rounded-2xl shadow-xl border-2 border-red-200 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Điền từ còn thiếu..." 
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                      className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-red-400 outline-none font-bold text-sm"
                    />
                    <button 
                      onClick={handleVerify}
                      className="bg-red-600 text-white px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-colors"
                    >
                      Xác nhận
                    </button>
                  </div>
                </div>
              )}

              {/* Game Controls Overlay */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button 
                  onClick={() => setShowInstructions(true)}
                  className="bg-white/90 p-3 rounded-2xl shadow-lg text-red-600 hover:scale-110 transition-transform border-2 border-red-100"
                >
                  <Info className="w-6 h-6" />
                </button>
                <button 
                  onClick={playInstructions}
                  className={`p-3 rounded-2xl shadow-lg transition-all border-2 ${
                    isSpeaking ? 'bg-red-600 text-white scale-110' : 'bg-white/90 text-red-600 border-red-100'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-6 h-6 animate-pulse" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <button 
                  onClick={handleHint}
                  disabled={hintsUsed >= 2 || score < 5}
                  className={`p-3 rounded-2xl shadow-lg transition-all border-2 ${
                    hintsUsed >= 2 || score < 5 ? 'bg-gray-100 text-gray-400 border-gray-200' : 'bg-white/90 text-yellow-600 border-yellow-100 hover:scale-110'
                  }`}
                  title={`Gợi ý (Tốn 5 điểm, còn ${2 - hintsUsed} lượt)`}
                >
                  <Lightbulb className="w-6 h-6" />
                </button>
                <button 
                  onClick={handleSkip}
                  className="bg-white/90 p-3 rounded-2xl shadow-lg text-amber-600 hover:scale-110 transition-transform border-2 border-amber-100"
                  title="Bỏ qua câu này (-2 điểm)"
                >
                  <SkipForward className="w-6 h-6" />
                </button>
              </div>

              {/* Feedback Overlay */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`absolute inset-0 flex flex-col items-center justify-center p-6 z-30 text-center ${
                      feedback.type === 'success' ? 'bg-emerald-50/95' : 'bg-red-50/95'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {feedback.type === 'success' ? (
                        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                      ) : (
                        <XCircle className="w-10 h-10 text-red-600" />
                      )}
                      <h3 className="text-2xl font-black uppercase italic">
                        {feedback.type === 'success' ? 'Tuyệt vời!' : 'Ối, sai rồi!'}
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-slate-700 max-w-2xl">{feedback.message}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {!currentPolicy && gameState === 'playing' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <RefreshCw className="w-12 h-12 text-red-200 animate-spin" />
                </div>
              )}
            </div>

            {/* Drop Zones / Category Buttons or Progress List for Medium Mode */}
            {selectedDifficulty === 'Trung bình' ? (
              <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                <div className="bg-white/50 rounded-3xl p-6 border-4 border-dashed border-amber-200 flex-1 overflow-y-auto scrollbar-hide">
                  <h3 className="text-amber-700 font-black uppercase italic mb-4 flex items-center gap-2">
                    <ScrollText className="w-5 h-5" />
                    Các chính sách đã hoàn thành:
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.values(placedPolicies).flat().map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-4 rounded-2xl shadow-sm border-2 border-amber-100 flex items-start gap-3"
                      >
                        <div className="bg-amber-500 text-white p-1.5 rounded-lg shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{p.text}</p>
                          <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider">{p.category}</p>
                        </div>
                      </motion.div>
                    ))}
                    {Object.values(placedPolicies).flat().length === 0 && (
                      <div className="col-span-full flex flex-col items-center justify-center py-12 opacity-40 grayscale">
                        <Hammer className="w-12 h-12 text-amber-300 mb-2" />
                        <p className="text-amber-800 font-bold italic">Chưa có chính sách nào được hoàn thành...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 overflow-y-auto pb-4 scrollbar-hide">
                {CATEGORIES.map((cat) => (
                  <motion.button
                    key={cat.name}
                    whileHover={disabledCategories.includes(cat.name) ? {} : { scale: 1.02, y: -5 }}
                    whileTap={disabledCategories.includes(cat.name) ? {} : { scale: 0.98 }}
                    onClick={() => !disabledCategories.includes(cat.name) && handleDrop(cat.name)}
                    disabled={disabledCategories.includes(cat.name)}
                    className={`flex flex-col rounded-3xl border-4 bg-white shadow-lg overflow-hidden group transition-all ${
                      disabledCategories.includes(cat.name) ? 'opacity-20 grayscale cursor-not-allowed' : 'border-slate-200'
                    }`}
                    style={{ borderColor: disabledCategories.includes(cat.name) ? '#cbd5e1' : cat.color + '20' }}
                  >
                    <div 
                      className="p-4 flex items-center gap-3 text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      <div className="bg-white/20 p-2 rounded-xl">
                        {cat.icon}
                      </div>
                      <span className="font-black uppercase tracking-tight text-sm">{cat.name}</span>
                    </div>
                    
                    <div className="flex-1 p-4 flex flex-col gap-2 min-h-[150px]" style={{ backgroundColor: cat.lightColor }}>
                      <AnimatePresence>
                        {placedPolicies[cat.name].map((p) => (
                          <motion.div
                            key={p.id}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white p-2 rounded-xl shadow-sm border-2 border-slate-100 text-xs font-bold text-slate-700 flex items-center gap-2"
                          >
                            <Sparkles className="w-3 h-3 text-yellow-500" />
                            {p.text}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {placedPolicies[cat.name].length === 0 && (
                        <div className="flex-1 flex items-center justify-center opacity-30 italic text-slate-400 text-xs text-center">
                          Đang chờ xây dựng...
                        </div>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        )}

        {gameState === 'end' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-4"
          >
            <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl border-8 border-red-500 max-w-2xl w-full text-center relative">
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-yellow-400 p-4 rounded-full shadow-xl border-4 border-white">
                <Trophy className="w-16 h-16 text-red-600" />
              </div>
              
              <h2 className="text-4xl md:text-5xl font-black text-red-600 mb-2 uppercase italic tracking-tighter mt-4">
                HOÀN THÀNH CÔNG TRÌNH!
              </h2>

              <div className="text-xl font-bold text-slate-700 mb-4">
                Chúc mừng kiến trúc sư <span className="text-red-600">{studentName}</span> - Lớp <span className="text-red-600">{studentClass}</span>
              </div>
              
              <div className="my-6 p-8 bg-red-50 rounded-[2rem] border-4 border-dashed border-red-200 relative">
                <div className="absolute -top-4 -right-4 bg-yellow-400 text-red-800 font-black px-4 py-1 rounded-full shadow-md text-sm">
                  SCORE
                </div>
                <p className="text-7xl font-mono font-black text-red-600">{score}</p>
                <div className="h-1 bg-red-200 my-6 w-1/2 mx-auto rounded-full"></div>
                <p className="text-xl font-bold text-slate-600">
                  Danh hiệu của bạn: <br/>
                  <span className="text-3xl text-red-700 uppercase italic font-black">{getRank()}</span>
                </p>
              </div>

              <div className="bg-slate-50 p-6 rounded-3xl mb-10 border-2 border-slate-100 text-left relative">
                <div className="absolute -top-4 -left-4 bg-red-600 text-white p-3 rounded-2xl shadow-lg">
                  <ScrollText className="w-6 h-6" />
                </div>
                <p className="text-red-600 font-black mb-2 text-lg uppercase italic">Hồ Quý Ly phán rằng:</p>
                <p className="text-lg font-medium text-slate-700 leading-relaxed italic">
                  "Các bạn học sinh lớp 11 thật xuất sắc! Những viên gạch tri thức này sẽ giúp Thành Nhà Hồ vững chãi ngàn thu. Hãy tiếp tục học tập tốt để xây dựng đất nước Việt Nam hùng cường nhé!"
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadResult}
                  className="flex items-center justify-center gap-3 px-8 py-4 bg-emerald-600 text-white text-xl font-black rounded-3xl shadow-[0_8px_0_0_#059669] hover:shadow-[0_4px_0_0_#059669] hover:translate-y-[4px] transition-all"
                >
                  <Download className="w-6 h-6" />
                  TẢI KẾT QUẢ
                </motion.button>

                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setGameState('start');
                    setStudentName('');
                    setStudentClass('');
                  }}
                  className="flex items-center justify-center gap-3 px-8 py-4 bg-red-600 text-white text-xl font-black rounded-3xl shadow-[0_8px_0_0_#B91C1C] hover:shadow-[0_4px_0_0_#B91C1C] hover:translate-y-[4px] transition-all"
                >
                  <RefreshCw className="w-6 h-6" />
                  CHƠI LẠI NÀO!
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Instructions Modal */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white p-8 rounded-[2.5rem] max-w-lg w-full border-4 border-red-500 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowInstructions(false)}
                className="absolute -top-4 -right-4 bg-red-600 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <XCircle className="w-8 h-8" />
              </button>
              
              <h3 className="text-3xl font-black text-red-600 mb-6 flex items-center gap-3 italic uppercase tracking-tighter">
                <Info className="w-8 h-8" />
                CÁCH CHƠI RẤT DỄ!
              </h3>
              
              <div className="space-y-6 text-lg font-medium text-slate-600">
                <div className="flex gap-4 items-start">
                  <div className="bg-red-100 text-red-600 font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0">1</div>
                  <p>Mỗi "viên gạch" là một chính sách cải cách quan trọng của Hồ Quý Ly.</p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="bg-red-100 text-red-600 font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0">2</div>
                  <p>Hãy chọn đúng "móng thành" (lĩnh vực) tương ứng để đặt gạch.</p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="bg-emerald-100 text-emerald-600 font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0">3</div>
                  <p><span className="font-black">Đúng: +10 điểm</span> và được xem giải thích thú vị.</p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="bg-red-100 text-red-600 font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0">4</div>
                  <p><span className="font-black">Sai: -5 điểm</span> và gạch sẽ quay lại vị trí cũ.</p>
                </div>
                {selectedDifficulty === 'Trung bình' && (
                  <div className="mt-4 p-4 bg-amber-50 rounded-2xl border-2 border-amber-200 text-amber-800 text-sm italic">
                    * Ở chế độ Trung bình, bạn chỉ cần điền đúng từ còn thiếu để hoàn thành thử thách!
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => setShowInstructions(false)}
                className="mt-10 w-full py-4 bg-red-600 text-white font-black text-xl rounded-2xl shadow-lg hover:bg-red-700 transition-colors"
              >
                ĐÃ HIỂU, CHƠI THÔI!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white p-3 text-center text-[10px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-100">
        Học Lịch Sử thật vui &bull; Lớp 11 &bull; Kiến trúc sư Đại Ngu &bull; &copy; 2026
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,700;0,800;1,800&display=swap');
        
        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
