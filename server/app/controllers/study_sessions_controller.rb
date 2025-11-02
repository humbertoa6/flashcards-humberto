class StudySessionsController < ApplicationController
  before_action :set_study_session, only: [:show, :end_session]

  def create
    level = PhonicsLevel.find(params[:phonics_level_id])
    session = StudySession.create!(phonics_level: level, started_at: Time.current)

    render json: session, status: :created
  end

  def end_session
    @study_session.update!(ended_at: Time.current)
    render json: { message: "Session ended", duration: @study_session.duration_seconds }
  end

  def show
    render json: {
      id: @study_session.id,
      level: @study_session.phonics_level.level_number,
      started_at: @study_session.started_at,
      ended_at: @study_session.ended_at,
      duration_seconds: @study_session.duration_seconds,
      total_reviews: @study_session.total_reviews,
      mastered_percentage: @study_session.mastered_percentage
    }
  end

  private

  def set_study_session
    @study_session = StudySession.find(params[:id])
  end
end
