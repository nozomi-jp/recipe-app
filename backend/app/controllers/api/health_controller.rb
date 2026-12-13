# 裏側（Rails）とデータベース（MySQL）が元気かどうかを答える入口
# GET /api/health
module Api
  class HealthController < ApplicationController
    def show
      mysql_version = ActiveRecord::Base.connection.select_value("SELECT VERSION()")
      render json: { rails: "ok", database: "ok", mysql_version: mysql_version }
    rescue ActiveRecord::ActiveRecordError => e
      # データベースにつながらなかったとき
      Rails.logger.error("データベースにつながりません: #{e.class}")
      render json: { rails: "ok", database: "error" }, status: :service_unavailable
    end
  end
end
