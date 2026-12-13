class ApplicationController < ActionController::API
  # 見つからないときは 404 と、日本語の理由を返す
  rescue_from ActiveRecord::RecordNotFound do
    render json: { errors: [ "見つかりませんでした" ] }, status: :not_found
  end
end
