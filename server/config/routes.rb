Rails.application.routes.draw do
  # Levels & word parts
  resources :phonics_levels, only: [:index] do
    resources :word_parts, only: [:index]
  end

  # Word part status updates
  resources :word_parts, only: [] do
    member do
      patch :update_status
    end
  end

  # Study sessions and reviews
  resources :study_sessions, only: [:create, :show] do
    member do
      patch :end, to: "study_sessions#end_session"
    end

    resources :flashcard_reviews, only: [:create]
  end

  # Health check
  get "up" => "rails/health#show", as: :rails_health_check

  # root "posts#index" # (optional, not needed for this test)
end
