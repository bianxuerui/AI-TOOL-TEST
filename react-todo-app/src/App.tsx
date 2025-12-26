import { useState, useEffect } from 'react';
import './App.css';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  category: 'work' | 'personal' | 'other';
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos ? JSON.parse(savedTodos) : [];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [category, setCategory] = useState<'work' | 'personal' | 'other'>('personal');

  // 保存到 localStorage
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (inputValue.trim()) {
      setTodos([...todos, {
        id: Date.now(),
        text: inputValue.trim(),
        completed: false,
        category
      }]);
      setInputValue('');
    }
  };

  const startEdit = (id: number, text: string) => {
    setEditId(id);
    setEditText(text);
  };

  const saveEdit = () => {
    if (editId !== null && editText.trim()) {
      setTodos(todos.map(todo => 
        todo.id === editId ? { ...todo, text: editText.trim() } : todo
      ));
      setEditId(null);
      setEditText('');
    }
  };

  const toggleComplete = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      editId !== null ? saveEdit() : addTodo();
    }
  };

  return (
    <div className="app-container">
      <div className="todo-card">
        <h1>Todo List</h1>
        
        {/* 统计信息 */}
        <div className="stats">
          <div className="stat-item">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">总数</span>
          </div>
          <div className="stat-item">
            <span className="stat-number completed">{stats.completed}</span>
            <span className="stat-label">已完成</span>
          </div>
          <div className="stat-item">
            <span className="stat-number active">{stats.active}</span>
            <span className="stat-label">进行中</span>
          </div>
        </div>

        {/* 添加任务区域 */}
        <div className="add-todo">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="添加新任务..."
            className="todo-input"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
            className="category-select"
          >
            <option value="work">工作</option>
            <option value="personal">个人</option>
            <option value="other">其他</option>
          </select>
          <button onClick={addTodo} className="add-button">
            添加
          </button>
        </div>

        {/* 筛选按钮 */}
        <div className="filters">
          <button 
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'active' : ''}
          >
            全部
          </button>
          <button 
            onClick={() => setFilter('active')}
            className={filter === 'active' ? 'active' : ''}
          >
            进行中
          </button>
          <button 
            onClick={() => setFilter('completed')}
            className={filter === 'completed' ? 'active' : ''}
          >
            已完成
          </button>
        </div>

        {/* 任务列表 */}
        <ul className="todo-list">
          {filteredTodos.map(todo => (
            <li 
              key={todo.id} 
              className={`todo-item ${todo.completed ? 'completed' : ''} ${todo.category}`}
            >
              {editId === todo.id ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  className="edit-input"
                />
              ) : (
                <>
                  <div className="todo-content" onClick={() => toggleComplete(todo.id)}>
                    <span className="checkbox">{todo.completed && '✓'}</span>
                    <span className="todo-text">{todo.text}</span>
                    <span className="category-badge">{todo.category === 'work' ? '💼' : todo.category === 'personal' ? '👤' : '📌'}</span>
                  </div>
                  <div className="todo-actions">
                    <button onClick={() => startEdit(todo.id, todo.text)} className="edit-btn">
                      ✏️
                    </button>
                    <button onClick={() => deleteTodo(todo.id)} className="delete-btn">
                      🗑️
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>

        {filteredTodos.length === 0 && (
          <p className="empty-state">暂无任务</p>
        )}
      </div>
    </div>
  );
}

export default App;