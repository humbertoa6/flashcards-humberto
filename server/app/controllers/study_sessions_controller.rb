class StudySessionsController < ApplicationController
  before_action :set_study_session, only: [:show, :end_session]

  def create
    level = PhonicsLevel.find(params[:phonics_level_id])
    session = level.study_sessions.create!(started_at: Time.current)
    render json: session, status: :created
  end

  def end_session
    @study_session.update!(ended_at: Time.current)
    render json: { message: "Session ended", duration: @study_session.duration_seconds }
  end

  def show
    render json: @study_session.as_json(methods: %i[duration_seconds total_reviews mastered_percentage],
                                        include: { phonics_level: { only: :level_number } })
  end

  private

  def set_study_session
    @study_session = StudySession.find(params[:id])
  end
end
