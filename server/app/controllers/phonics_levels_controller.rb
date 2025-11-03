class PhonicsLevelsController < ApplicationController
  def index
    min_level = [params[:min_level].to_i, 1].max
    order_by = sanitize_order(params[:order_by])

    levels = PhonicsLevel
               .where("level_number >= ?", min_level)
               .order(order_by)

    render json: levels.as_json(methods: :word_part_count)
  end

  private

  def sanitize_order(param)
    allowed = %w[level_number created_at updated_at]
    return "level_number" unless param.present?

    col, dir = param.split
    dir = %w[ASC DESC].include?(dir&.upcase) ? dir : "ASC"
    allowed.include?(col) ? "#{col} #{dir}" : "level_number"
  end
end
