import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../App';

export default function EditScript() {
  const { id } = useParams<{ id: string }>();
  const [name, setName] = useState('');
  const [type, setType] = useState('推理');
  const [difficulty, setDifficulty] = useState(3);
  const [audience, setAudience] = useState('新手友好');
  const [minPlayers, setMinPlayers] = useState(4);
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [duration, setDuration] = useState(180);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) loadScript(id);
  }, [id]);

  const loadScript = async (scriptId: string) => {
    setFetching(true);
    try {
      const data = await api.getScript(scriptId);
      setName(data.name || '');
      setType(data.type || '推理');
      setDifficulty(data.difficulty || 3);
      setAudience(data.audience || '进阶');
      setMinPlayers(data.min_players || 4);
      setMaxPlayers(data.max_players || 6);
      setDuration(data.duration || 180);
      setDescription(data.description || '');
      const tagList = data.tags ? JSON.parse(typeof data.tags === 'string' ? data.tags : '[]') : [];
      setTags(tagList.join(', '));
    } catch (err: any) {
      showToast(err.message || '加载剧本失败', 'error');
      navigate('/store');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      showToast('请填写剧本名称和简介', 'error');
      return;
    }
    if (minPlayers > maxPlayers) {
      showToast('最少人数不能大于最多人数', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.updateScript(id!, {
        name, type, difficulty, audience,
        minPlayers, maxPlayers, duration, description,
        tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []
      });
      showToast('剧本更新成功！', 'success');
      navigate('/store');
    } catch (err: any) {
      showToast(err.message || '更新失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="loading"><div className="spinner"></div><span>加载中...</span></div>;
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1>✏️ 编辑剧本</h1>
          <p>修改剧本信息</p>
        </div>

        <div className="card">
          <div className="card-body" style={{ padding: 32 }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">剧本名称 *</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="输入剧本名称"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">剧本类型 *</label>
                  <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
                    <option value="推理">推理</option>
                    <option value="情感">情感</option>
                    <option value="恐怖">恐怖</option>
                    <option value="欢乐">欢乐</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">难度等级 *</label>
                  <select className="form-select" value={difficulty} onChange={e => setDifficulty(Number(e.target.value))}>
                    <option value={1}>★☆☆☆☆ 新手友好</option>
                    <option value={2}>★★☆☆☆ 入门</option>
                    <option value={3}>★★★☆☆ 中等</option>
                    <option value={4}>★★★★☆ 进阶</option>
                    <option value={5}>★★★★★ 硬核</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">适合人群 *</label>
                  <select className="form-select" value={audience} onChange={e => setAudience(e.target.value)}>
                    <option value="新手友好">🌱 新手友好</option>
                    <option value="进阶">🔥 进阶</option>
                    <option value="硬核">💀 硬核</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">最少人数 *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={minPlayers}
                    onChange={e => setMinPlayers(Number(e.target.value))}
                    min={1}
                    max={20}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">最多人数 *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={maxPlayers}
                    onChange={e => setMaxPlayers(Number(e.target.value))}
                    min={1}
                    max={20}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">时长(分钟) *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    min={30}
                    step={30}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">剧本简介 *</label>
                <textarea
                  className="form-textarea"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="详细描述剧本的故事背景、特色亮点等..."
                  rows={5}
                />
              </div>

              <div className="form-group">
                <label className="form-label">标签（用逗号分隔）</label>
                <input
                  type="text"
                  className="form-input"
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  placeholder="例如：硬核推理, 悬疑, 反转"
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? '保存中...' : '保存修改'}
                </button>
                <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate(-1)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
