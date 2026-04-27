const supabase = require('../config/supabase');

const createReview = async (req, res) => {
  try {
    const { teacher_id, subject_id, period_id, rating, comment } = req.body;
    
    // Obtener student_id desde el token (inyectado por authMiddleware)
    const student_id = req.user.id;

    if (!teacher_id || !subject_id || !period_id || !rating) {
      return res.status(400).json({ error: 'Faltan campos obligatorios (teacher_id, subject_id, period_id, rating).' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'El rating debe estar entre 1 y 5.' });
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          student_id,
          teacher_id,
          subject_id,
          period_id,
          rating,
          comment,
          status: 'pending' // Estado fantasma inicial
        }
      ])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // unique_violation en Postgres
        return res.status(409).json({ error: 'Ya has enviado una reseña para este profesor y materia en este periodo.' });
      }
      throw error;
    }

    // Devolvemos el registro completo al frontend para que lo renderice en "estado fantasma"
    res.status(201).json({ message: 'Reseña enviada correctamente y en espera de aprobación', review: data });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getTeacherReviews = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Solo se obtienen las reseñas con status 'approved' y se omite explícitamente el student_id
    const { data, error } = await supabase
      .from('reviews')
      .select('id, period_id, rating, comment, status, created_at, subject_id, subjects(name, code)')
      .eq('teacher_id', teacherId)
      .eq('status', 'approved');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching teacher reviews:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido. Debe ser approved o rejected.' });
    }

    const { data, error } = await supabase
      .from('reviews')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
         return res.status(404).json({ error: 'Reseña no encontrada' });
      }
      throw error;
    }

    res.json({ message: 'Estado de reseña actualizado', review: data });
  } catch (error) {
    console.error('Error updating review status:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  createReview,
  getTeacherReviews,
  updateReviewStatus
};
