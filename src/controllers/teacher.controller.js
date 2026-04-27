const supabase = require('../config/supabase');

const getTeachers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('teachers')
      .select('id, name, department');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getTeacherById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('teachers')
      .select('id, name, department')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Profesor no encontrado' });
      }
      throw error;
    }
    res.json(data);
  } catch (error) {
    console.error('Error fetching teacher by ID:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getTeachers,
  getTeacherById
};
